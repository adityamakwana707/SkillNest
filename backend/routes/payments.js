import express from 'express';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

const razorpayKeyId = process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_ID.trim();
const razorpayKeySecret = process.env.RAZORPAY_KEY_SECRET && process.env.RAZORPAY_KEY_SECRET.trim();

if (!razorpayKeyId || !razorpayKeySecret || razorpayKeyId.toLowerCase().includes('your') || razorpayKeySecret.toLowerCase().includes('your')) {
  console.warn('⚠️  Razorpay keys not configured or contain placeholder values');
}

const razorpay = razorpayKeyId && razorpayKeySecret
  ? new Razorpay({ key_id: razorpayKeyId, key_secret: razorpayKeySecret })
  : null;

// Public status endpoint to diagnose Razorpay configuration quickly
router.get('/status', (req, res) => {
  const configured = !!razorpay;
  const keyPreview = razorpayKeyId ? razorpayKeyId.slice(-8) : null;

  res.json({
    razorpayConfigured: configured,
    keyPreview: configured ? `••••${keyPreview}` : keyPreview,
  });
});

router.post('/create-order', authenticateToken, async (req, res) => {
  try {
    if (!razorpay) {
      return res.status(500).json({
        message: 'Payment system not configured',
        code: 'RAZORPAY_NOT_CONFIGURED',
      });
    }

    console.log('Create-order called', { userId: req.user?._id?.toString(), body: req.body });

    const { courseId } = req.body;
    if (!courseId) return res.status(400).json({ message: 'Course ID is required' });

    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ message: 'Course not found' });

    const existingEnrollment = await Enrollment.findOne({ userId: req.user._id, courseId });
    if (existingEnrollment) return res.status(400).json({ message: 'Already enrolled in this course' });

    if (course.price === 0) {
      const enrollment = new Enrollment({ userId: req.user._id, courseId, progress: new Map() });
      await enrollment.save();
      return res.json({ success: true, enrollmentId: enrollment._id });
    }

    if (typeof course.price !== 'number' || Number.isNaN(course.price)) {
      console.error('Invalid course price for course', courseId, course.price);
      return res.status(500).json({ message: 'Invalid course price configured' });
    }

    const amount = Math.round(course.price * 100); // paise
    if (amount <= 0) return res.status(400).json({ message: 'Invalid payment amount' });

    const options = {
      amount,
      currency: 'INR',
      receipt: `rcpt_${courseId}_${Date.now()}`,
      notes: {
        userId: req.user._id.toString(),
        courseId: courseId.toString(),
        courseTitle: course.title,
      },
    };

    const order = await razorpay.orders.create(options);

    res.json({ orderId: order.id, amount: order.amount, currency: order.currency, keyId: razorpayKeyId });
  } catch (error) {
    console.error('Create-order error:', error && (error.stack || error));
    res.status(500).json({ message: error?.message || 'Error creating order', error: error });
  }
});

router.post('/confirm', authenticateToken, async (req, res) => {
  try {
    if (!razorpay) return res.status(500).json({ message: 'Payment system not configured', code: 'RAZORPAY_NOT_CONFIGURED' });

    const { razorpay_payment_id, razorpay_order_id, razorpay_signature, courseId } = req.body;
    if (!razorpay_payment_id || !razorpay_order_id || !razorpay_signature || !courseId) {
      return res.status(400).json({ message: 'Payment details and course ID are required' });
    }

    const generatedSignature = crypto.createHmac('sha256', razorpayKeySecret).update(`${razorpay_order_id}|${razorpay_payment_id}`).digest('hex');
    if (generatedSignature !== razorpay_signature) {
      console.error('Invalid Razorpay signature', { generatedSignature, razorpay_signature });
      return res.status(400).json({ message: 'Invalid signature' });
    }

    const enrollment = new Enrollment({ userId: req.user._id, courseId, progress: new Map(), paymentIntentId: razorpay_payment_id });
    await enrollment.save();

    res.json({ success: true, enrollment, message: 'Enrollment successful' });
  } catch (error) {
    console.error('Payment confirmation error:', error && (error.stack || error));
    res.status(500).json({ message: 'Error confirming payment', error: error?.message || error });
  }
});

export default router;
