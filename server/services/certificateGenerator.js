const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const QRCode = require('qrcode');

class CertificateGenerator {
  constructor() {
    this.certificatesDir = path.join(__dirname, '../certificates');
    this.ensureDirectoryExists();
  }

  ensureDirectoryExists() {
    if (!fs.existsSync(this.certificatesDir)) {
      fs.mkdirSync(this.certificatesDir, { recursive: true });
    }
  }

  async generateCertificate(certificateData) {
    const { certificateId, studentName, courseName, completionDate } = certificateData;
    
    // Create PDF document
    const doc = new PDFDocument({
      size: 'LETTER',
      margins: { top: 50, bottom: 50, left: 50, right: 50 }
    });

    const fileName = `${certificateId}.pdf`;
    const filePath = path.join(this.certificatesDir, fileName);
    const stream = fs.createWriteStream(filePath);
    doc.pipe(stream);

    // Background color
    doc.rect(0, 0, doc.page.width, doc.page.height).fill('#f8f9fa');

    // Border
    doc.strokeColor('#2c3e50')
       .lineWidth(5)
       .rect(30, 30, doc.page.width - 60, doc.page.height - 60)
       .stroke();

    // Decorative border
    doc.strokeColor('#3498db')
       .lineWidth(2)
       .rect(40, 40, doc.page.width - 80, doc.page.height - 80)
       .stroke();

    // Title
    doc.fontSize(36)
       .fillColor('#2c3e50')
       .font('Helvetica-Bold')
       .text('CERTIFICATE OF COMPLETION', {
         align: 'center',
         y: 100
       });

    // Subtitle
    doc.fontSize(16)
       .fillColor('#7f8c8d')
       .font('Helvetica')
       .text('This is to certify that', {
         align: 'center',
         y: 160
       });

    // Student Name
    doc.fontSize(32)
       .fillColor('#2c3e50')
       .font('Helvetica-Bold')
       .text(studentName, {
         align: 'center',
         y: 200
       });

    // Course completion text
    doc.fontSize(16)
       .fillColor('#7f8c8d')
       .font('Helvetica')
       .text('has successfully completed the course', {
         align: 'center',
         y: 260
       });

    // Course Name
    doc.fontSize(24)
       .fillColor('#3498db')
       .font('Helvetica-Bold')
       .text(courseName, {
         align: 'center',
         y: 300
       });

    // Date
    const formattedDate = new Date(completionDate).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    doc.fontSize(14)
       .fillColor('#7f8c8d')
       .font('Helvetica')
       .text(`Completed on ${formattedDate}`, {
         align: 'center',
         y: 360
       });

    // Certificate ID
    doc.fontSize(12)
       .fillColor('#95a5a6')
       .font('Helvetica')
       .text(`Certificate ID: ${certificateId}`, {
         align: 'center',
         y: 400
       });

    // QR Code (placeholder - will be generated)
    const qrCodeData = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/verify/${certificateId}`;
    try {
      const qrCodeBuffer = await QRCode.toBuffer(qrCodeData, { width: 150 });
      doc.image(qrCodeBuffer, doc.page.width / 2 - 75, 450, { width: 150 });
    } catch (error) {
      console.error('Error generating QR code:', error);
    }

    // Verification text
    doc.fontSize(10)
       .fillColor('#95a5a6')
       .font('Helvetica')
       .text('Scan QR code or visit verification portal to verify this certificate', {
         align: 'center',
         y: 620
       });

    // Footer
    doc.fontSize(10)
       .fillColor('#bdc3c7')
       .font('Helvetica')
       .text('This certificate is verified on the blockchain', {
         align: 'center',
         y: doc.page.height - 80
       });

    // Finalize PDF
    doc.end();

    // Wait for PDF to be written
    await new Promise((resolve, reject) => {
      stream.on('finish', resolve);
      stream.on('error', reject);
    });

    // Calculate hash
    const hash = await this.calculateHash(filePath);

    return {
      filePath,
      fileName,
      hash
    };
  }

  async calculateHash(filePath) {
    const fileBuffer = fs.readFileSync(filePath);
    const hashSum = crypto.createHash('sha256');
    hashSum.update(fileBuffer);
    return hashSum.digest('hex');
  }

  async verifyCertificate(filePath, expectedHash) {
    const actualHash = await this.calculateHash(filePath);
    return actualHash === expectedHash;
  }
}

module.exports = new CertificateGenerator();

