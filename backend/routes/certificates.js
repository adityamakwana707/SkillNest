import express from 'express';
import PDFDocument from 'pdfkit';
import Enrollment from '../models/Enrollment.js';
import Course from '../models/Course.js';
import User from '../models/User.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

const calculateCompletion = (enrollment, course) => {
  if (!course.lessons || course.lessons.length === 0) return 0;
  
  let progressObj = {};
  if (enrollment.progress instanceof Map) {
    enrollment.progress.forEach((value, key) => {
      progressObj[key.toString()] = value;
    });
  } else {
    progressObj = enrollment.progress || {};
  }
  
  const completedLessons = course.lessons.filter(lesson => {
    const lessonId = lesson._id?.toString() || lesson._id;
    return progressObj[lessonId] === true || progressObj[lessonId?.toString()] === true;
  }).length;
  
  return Math.round((completedLessons / course.lessons.length) * 100);
};

router.get('/:enrollmentId', authenticateToken, async (req, res) => {
  try {
    const enrollmentId = req.params.enrollmentId;
    const enrollment = await Enrollment.findById(enrollmentId)
      .populate('courseId')
      .populate('userId');

    if (!enrollment) {
      return res.status(404).json({ message: 'Enrollment not found' });
    }

    if (enrollment.userId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const course = enrollment.courseId;
    const user = enrollment.userId;
    const completion = calculateCompletion(enrollment, course);

    if (completion < 100) {
      return res.status(400).json({ 
        message: 'Course not completed yet',
        progress: completion 
      });
    }

    const doc = new PDFDocument({
      size: 'LETTER',
      layout: 'landscape',
      margins: { top: 0, bottom: 0, left: 0, right: 0 }
    });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename=certificate-${enrollmentId}.pdf`);
    doc.pipe(res);

    const width = doc.page.width;
    const height = doc.page.height;
    const centerX = width / 2;

    doc.rect(0, 0, width, height).fill('#ffffff');
    
    doc.strokeColor('#0ea5e9').lineWidth(30);
    doc.rect(20, 20, width - 40, height - 40).stroke();
    
    doc.strokeColor('#0284c7').lineWidth(10);
    doc.rect(40, 40, width - 80, height - 80).stroke();
    
    doc.strokeColor('#e0f2fe').lineWidth(4);
    doc.rect(60, 60, width - 120, height - 120).stroke();

    doc.fillColor('#f8fafc')
       .rect(80, 80, width - 160, height - 160)
       .fill();

    doc.fontSize(72)
       .fillColor('#0ea5e9')
       .font('Helvetica-Bold')
       .text('CERTIFICATE', centerX, 140, { align: 'center' });

    doc.fontSize(36)
       .fillColor('#0284c7')
       .font('Helvetica')
       .text('OF COMPLETION', centerX, 210, { align: 'center' });

    doc.strokeColor('#0ea5e9').lineWidth(5);
    doc.moveTo(centerX - 250, 270)
       .lineTo(centerX + 250, 270)
       .stroke();

    doc.circle(centerX - 250, 270, 8).fill('#0ea5e9');
    doc.circle(centerX + 250, 270, 8).fill('#0ea5e9');

    doc.fontSize(24)
       .fillColor('#475569')
       .font('Helvetica')
       .text('This is to certify that', centerX, 320, { align: 'center' });

    doc.fontSize(48)
       .fillColor('#0ea5e9')
       .font('Helvetica-Bold')
       .text(user.name.toUpperCase(), centerX, 370, { align: 'center', width: width - 280 });

    doc.fontSize(22)
       .fillColor('#64748b')
       .font('Helvetica')
       .text('has successfully completed the course', centerX, 450, { align: 'center' });

    doc.fontSize(36)
       .fillColor('#0284c7')
       .font('Helvetica-Bold')
       .text(course.title, centerX, 510, {
         align: 'center',
         width: width - 200
       });

    doc.strokeColor('#0ea5e9').lineWidth(3);
    doc.moveTo(centerX - 200, 580)
       .lineTo(centerX + 200, 580)
       .stroke();

    const completionDate = new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    doc.fontSize(18)
       .fillColor('#64748b')
       .font('Helvetica')
       .text(`Issued on ${completionDate}`, centerX, height - 180, { align: 'center' });

    const certId = enrollment.certificateId || `SN-${enrollmentId.toString().slice(-8).toUpperCase()}`;
    doc.fontSize(14)
       .fillColor('#94a3b8')
       .font('Helvetica-Oblique')
       .text(`Certificate ID: ${certId}`, centerX, height - 140, { align: 'center' });

    doc.fontSize(20)
       .fillColor('#0ea5e9')
       .font('Helvetica-Bold')
       .text('SkillNest', centerX, height - 100, { align: 'center' });

    doc.fontSize(14)
       .fillColor('#94a3b8')
       .font('Helvetica')
       .text('Learning Platform', centerX, height - 75, { align: 'center' });

    if (!enrollment.certificateIssued) {
      enrollment.certificateIssued = true;
      enrollment.certificateId = certId;
      await enrollment.save();
    }

    doc.end();
  } catch (error) {
    console.error('Certificate generation error:', error);
    res.status(500).json({ message: 'Error generating certificate', error: error.message });
  }
});

router.get('/share/:enrollmentId', authenticateToken, async (req, res) => {
  try {
    const enrollmentId = req.params.enrollmentId;
    const enrollment = await Enrollment.findById(enrollmentId)
      .populate('courseId')
      .populate('userId');

    if (!enrollment) {
      return res.status(404).json({ message: 'Enrollment not found' });
    }

    if (enrollment.userId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const course = enrollment.courseId;
    const completion = calculateCompletion(enrollment, course);

    if (completion < 100) {
      return res.status(400).json({ 
        message: 'Course not completed yet',
        progress: completion 
      });
    }

    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    const shareLink = `${frontendUrl}/certificates/${enrollmentId}`;

    res.json({
      shareLink,
      enrollmentId: enrollment._id,
      courseTitle: course.title,
      studentName: enrollment.userId.name,
      completionDate: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ message: 'Error generating share link', error: error.message });
  }
});

export default router;
