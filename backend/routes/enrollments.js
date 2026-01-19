import express from 'express';
import Enrollment from '../models/Enrollment.js';
import Course from '../models/Course.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.post('/', authenticateToken, async (req, res) => {
  try {
    const { courseId } = req.body;
    if (!courseId) {
      return res.status(400).json({ message: 'Course ID is required' });
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    const existingEnrollment = await Enrollment.findOne({
      userId: req.user._id,
      courseId: courseId
    });

    if (existingEnrollment) {
      return res.status(400).json({ message: 'Already enrolled in this course' });
    }

    const enrollment = new Enrollment({
      userId: req.user._id,
      courseId: courseId,
      progress: new Map()
    });

    await enrollment.save();
    await enrollment.populate('courseId', 'title slug thumbnailUrl');

    res.status(201).json(enrollment);
  } catch (error) {
    res.status(500).json({ message: 'Error enrolling in course', error: error.message });
  }
});

router.get('/me', authenticateToken, async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ userId: req.user._id })
      .populate('courseId', 'title slug thumbnailUrl description category difficulty price lessons instructor')
      .sort({ enrolledAt: -1 });

    const enrollmentsWithProgress = enrollments
      .filter(enrollment => enrollment.courseId !== null)
      .map(enrollment => {
        const progressObj = {};
        if (enrollment.progress instanceof Map) {
          enrollment.progress.forEach((value, key) => {
            progressObj[key.toString()] = value;
          });
        } else if (enrollment.progress) {
          Object.assign(progressObj, enrollment.progress);
        }

        return {
          ...enrollment.toObject(),
          progress: progressObj
        };
      });

    res.json(enrollmentsWithProgress);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching enrollments', error: error.message });
  }
});

router.put('/:id/progress', authenticateToken, async (req, res) => {
  try {
    const { lessonId, completed } = req.body;
    if (!lessonId || typeof completed !== 'boolean') {
      return res.status(400).json({ message: 'lessonId and completed (boolean) are required' });
    }

    const enrollment = await Enrollment.findById(req.params.id);
    if (!enrollment) {
      return res.status(404).json({ message: 'Enrollment not found' });
    }

    if (enrollment.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    enrollment.progress.set(lessonId.toString(), completed);
    await enrollment.save();

    const progressObj = {};
    enrollment.progress.forEach((value, key) => {
      progressObj[key] = value;
    });

    res.json({
      ...enrollment.toObject(),
      progress: progressObj
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(404).json({ message: 'Enrollment not found' });
    }
    res.status(500).json({ message: 'Error updating progress', error: error.message });
  }
});

export default router;
