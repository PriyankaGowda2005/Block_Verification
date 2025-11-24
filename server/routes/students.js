const express = require('express');
const router = express.Router();
const Student = require('../models/Student');
const Course = require('../models/Course');
const Certificate = require('../models/Certificate');
const certificateGenerator = require('../services/certificateGenerator');
const blockchainService = require('../services/blockchainService');
const { body, validationResult } = require('express-validator');

// Get all students
router.get('/', async (req, res) => {
  try {
    const students = await Student.find().populate('enrolledCourses.courseId');
    res.json(students);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single student
router.get('/:id', async (req, res) => {
  try {
    const student = await Student.findById(req.params.id)
      .populate('enrolledCourses.courseId');
    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }
    res.json(student);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Register student
router.post('/', [
  body('name').notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('studentId').notEmpty().withMessage('Student ID is required'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const student = new Student(req.body);
    await student.save();
    res.status(201).json(student);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ error: 'Email or Student ID already exists' });
    }
    res.status(400).json({ error: error.message });
  }
});

// Enroll student in course
router.post('/:id/enroll', [
  body('courseId').notEmpty().withMessage('Course ID is required'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    const course = await Course.findById(req.body.courseId);
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    // Check if already enrolled
    const existingEnrollment = student.enrolledCourses.find(
      e => e.courseId.toString() === req.body.courseId
    );

    if (existingEnrollment) {
      return res.status(400).json({ error: 'Student already enrolled in this course' });
    }

    student.enrolledCourses.push({
      courseId: req.body.courseId,
      status: 'enrolled'
    });

    await student.save();
    await student.populate('enrolledCourses.courseId');
    res.json(student);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Mark course as completed (automatically generates certificate)
router.post('/:id/complete', [
  body('courseId').notEmpty().withMessage('Course ID is required'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    const course = await Course.findById(req.body.courseId);
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    const enrollment = student.enrolledCourses.find(
      e => e.courseId.toString() === req.body.courseId
    );

    if (!enrollment) {
      return res.status(404).json({ error: 'Student not enrolled in this course' });
    }

    if (enrollment.status === 'completed') {
      return res.status(400).json({ error: 'Course already marked as completed' });
    }

    // Mark course as completed
    enrollment.status = 'completed';
    enrollment.completedAt = new Date();
    await student.save();

    // Automatically generate certificate
    let certificate = null;
    let certificateError = null;
    
    try {
      // Check if certificate already exists
      const existingCert = await Certificate.findOne({ 
        studentId: student._id, 
        courseId: course._id 
      });

      if (!existingCert) {
        // Generate unique certificate ID
        const certificateId = `CERT-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

        // Generate certificate PDF
        const { filePath, fileName, hash } = await certificateGenerator.generateCertificate({
          certificateId,
          studentName: student.name,
          courseName: course.name,
          completionDate: enrollment.completedAt
        });

        // Store certificate hash on blockchain
        let txHash = null;
        try {
          txHash = await blockchainService.issueCertificate({
            certificateId,
            studentName: student.name,
            courseName: course.name,
            completionDate: enrollment.completedAt,
            certificateHash: hash
          });
        } catch (blockchainError) {
          console.error('Blockchain error:', blockchainError);
          // Continue even if blockchain fails (for development)
        }

        // Save certificate to database
        certificate = new Certificate({
          certificateId,
          studentId: student._id,
          courseId: course._id,
          studentName: student.name,
          courseName: course.name,
          completionDate: enrollment.completedAt,
          certificateHash: hash,
          blockchainTxHash: txHash,
          pdfPath: fileName
        });

        await certificate.save();
      } else {
        certificate = existingCert;
      }
    } catch (error) {
      console.error('Error generating certificate:', error);
      certificateError = error.message;
      // Don't fail the completion if certificate generation fails
    }

    res.json({ 
      message: 'Course marked as completed',
      enrollment,
      certificate: certificate ? {
        ...certificate.toObject(),
        downloadUrl: `/api/certificates/download/${certificate._id}`
      } : null,
      certificateError: certificateError || null
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Get student certificates
router.get('/:id/certificates', async (req, res) => {
  try {
    const certificates = await Certificate.find({ studentId: req.params.id })
      .populate('courseId')
      .sort({ issuedAt: -1 });
    res.json(certificates);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

