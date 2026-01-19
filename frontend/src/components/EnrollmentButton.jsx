import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import PaymentModal from './PaymentModal';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const EnrollmentButton = ({ courseId, coursePrice, courseTitle, isEnrolled, onEnrollmentChange }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPayment, setShowPayment] = useState(false);
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleEnroll = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (coursePrice > 0) {
      setShowPayment(true);
      return;
    }

    setLoading(true);
    setError('');

    try {
      await axios.post(`${API_URL}/enrollments`, { courseId });
      if (onEnrollmentChange) {
        onEnrollmentChange();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to enroll in course');
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentSuccess = () => {
    setShowPayment(false);
    if (onEnrollmentChange) {
      onEnrollmentChange();
    }
  };

  if (isEnrolled) {
    return (
      <button
        disabled
        className="btn-secondary cursor-not-allowed opacity-75"
      >
        Already Enrolled
      </button>
    );
  }

  return (
    <div>
      <button
        onClick={handleEnroll}
        disabled={loading}
        className="btn-primary w-full md:w-auto"
      >
        {loading ? 'Enrolling...' : coursePrice > 0 ? `Enroll for $${coursePrice}` : 'Enroll Now'}
      </button>
      {error && <p className="text-red-600 text-sm mt-2">{error}</p>}
      
      <PaymentModal
        isOpen={showPayment}
        onClose={() => setShowPayment(false)}
        courseId={courseId}
        courseTitle={courseTitle}
        coursePrice={coursePrice}
        onSuccess={handlePaymentSuccess}
      />
    </div>
  );
};

export default EnrollmentButton;
