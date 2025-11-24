const express = require('express');
const router = express.Router();
const Certificate = require('../models/Certificate');
const Student = require('../models/Student');
const Course = require('../models/Course');
const certificateGenerator = require('../services/certificateGenerator');
const blockchainService = require('../services/blockchainService');
const { body, validationResult } = require('express-validator');
const path = require('path');
const fs = require('fs');

// Generate certificate for completed course
router.post('/generate', [
  body('studentId').notEmpty().withMessage('Student ID is required'),
  body('courseId').notEmpty().withMessage('Course ID is required'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { studentId, courseId } = req.body;

    // Get student and course
    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    // Check if course is completed
    const enrollment = student.enrolledCourses.find(
      e => e.courseId.toString() === courseId && e.status === 'completed'
    );

    if (!enrollment) {
      return res.status(400).json({ error: 'Course must be completed before generating certificate' });
    }

    // Check if certificate already exists
    const existingCert = await Certificate.findOne({ studentId, courseId });
    if (existingCert) {
      return res.status(400).json({ error: 'Certificate already exists for this course' });
    }

    // Generate unique certificate ID
    const certificateId = `CERT-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

    // Generate certificate PDF
    const { filePath, fileName, hash } = await certificateGenerator.generateCertificate({
      certificateId,
      studentName: student.name,
      courseName: course.name,
      completionDate: enrollment.completedAt || new Date()
    });

    // Store certificate hash on blockchain
    let txHash = null;
    try {
      txHash = await blockchainService.issueCertificate({
        certificateId,
        studentName: student.name,
        courseName: course.name,
        completionDate: enrollment.completedAt || new Date(),
        certificateHash: hash
      });
    } catch (blockchainError) {
      console.error('Blockchain error:', blockchainError);
      // Continue even if blockchain fails (for development)
      // In production, you might want to handle this differently
    }

    // Save certificate to database
    const certificate = new Certificate({
      certificateId,
      studentId,
      courseId,
      studentName: student.name,
      courseName: course.name,
      completionDate: enrollment.completedAt || new Date(),
      certificateHash: hash,
      blockchainTxHash: txHash,
      pdfPath: fileName
    });

    await certificate.save();

    res.status(201).json({
      message: 'Certificate generated successfully',
      certificate: {
        ...certificate.toObject(),
        downloadUrl: `/api/certificates/download/${certificate._id}`
      }
    });
  } catch (error) {
    console.error('Error generating certificate:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get certificate details
router.get('/:id', async (req, res) => {
  try {
    const certificate = await Certificate.findById(req.params.id)
      .populate('studentId')
      .populate('courseId');
    
    if (!certificate) {
      return res.status(404).json({ error: 'Certificate not found' });
    }

    res.json(certificate);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get certificate by certificate ID
router.get('/by-id/:certificateId', async (req, res) => {
  try {
    const certificate = await Certificate.findOne({ certificateId: req.params.certificateId })
      .populate('studentId')
      .populate('courseId');
    
    if (!certificate) {
      return res.status(404).json({ error: 'Certificate not found' });
    }

    res.json(certificate);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Verify certificate
router.get('/verify/:certificateId', async (req, res) => {
  try {
    const { certificateId } = req.params;
    const { hash } = req.query;

    // Get certificate from database
    const certificate = await Certificate.findOne({ certificateId });
    if (!certificate) {
      return res.status(404).json({ 
        isValid: false, 
        error: 'Certificate not found in database' 
      });
    }

    // Verify on blockchain
    let blockchainValid = false;
    try {
      blockchainValid = await blockchainService.verifyCertificate(
        certificateId,
        hash || certificate.certificateHash
      );
    } catch (error) {
      console.error('Blockchain verification error:', error);
    }

    // Get blockchain data
    let blockchainData = null;
    try {
      blockchainData = await blockchainService.getCertificate(certificateId);
    } catch (error) {
      console.error('Error fetching blockchain data:', error);
    }

    res.json({
      isValid: blockchainValid,
      certificate: certificate,
      blockchainData: blockchainData,
      message: blockchainValid 
        ? 'Certificate is valid and verified on blockchain' 
        : 'Certificate verification failed'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Verify uploaded certificate
router.post('/verify-upload', async (req, res) => {
  try {
    const { certificateId, hash } = req.body;

    if (!certificateId || !hash) {
      return res.status(400).json({ error: 'Certificate ID and hash are required' });
    }

    // Verify on blockchain
    const isValid = await blockchainService.verifyCertificate(certificateId, hash);

    // Get certificate data
    let certificate = null;
    try {
      certificate = await Certificate.findOne({ certificateId });
    } catch (error) {
      console.error('Error fetching certificate:', error);
    }

    res.json({
      isValid,
      certificate,
      message: isValid 
        ? 'Certificate is valid and verified on blockchain' 
        : 'Certificate verification failed - hash does not match'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Download certificate PDF
router.get('/download/:id', async (req, res) => {
  try {
    const certificate = await Certificate.findById(req.params.id);
    if (!certificate) {
      return res.status(404).json({ error: 'Certificate not found' });
    }

    const filePath = path.join(__dirname, '../certificates', certificate.pdfPath);
    
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'Certificate file not found' });
    }

    res.download(filePath, `${certificate.certificateId}.pdf`, (err) => {
      if (err) {
        console.error('Error downloading file:', err);
        res.status(500).json({ error: 'Error downloading certificate' });
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all certificates
router.get('/', async (req, res) => {
  try {
    const certificates = await Certificate.find()
      .populate('studentId')
      .populate('courseId')
      .sort({ issuedAt: -1 });
    res.json(certificates);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

