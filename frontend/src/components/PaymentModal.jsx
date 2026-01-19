import { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (document.getElementById('razorpay-script')) return resolve(true);
    const script = document.createElement('script');
    script.id = 'razorpay-script';
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

const PaymentForm = ({ courseId, courseTitle, coursePrice, onSuccess, onCancel }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // no-op: we create order when user clicks Pay
  }, [courseId]);

  const handlePay = async () => {
    setLoading(true);
    setError('');

    try {
      const loaded = await loadRazorpayScript();
      if (!loaded) {
        setError('Failed to load payment gateway.');
        setLoading(false);
        return;
      }

      const resp = await axios.post(`${API_URL}/payments/create-order`, { courseId });
      if (resp.data && resp.data.success) {
        // free course enrolled
        onSuccess();
        setLoading(false);
        return;
      }

      const { orderId, amount, currency, keyId } = resp.data;
      if (!orderId) {
        setError(resp.data.message || 'Failed to initialize payment');
        setLoading(false);
        return;
      }

      const options = {
        key: keyId,
        amount: amount,
        currency: currency || 'INR',
        name: 'SkillNest',
        description: courseTitle,
        order_id: orderId,
        handler: async function (response) {
          try {
            const confirmResp = await axios.post(`${API_URL}/payments/confirm`, {
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_signature: response.razorpay_signature,
              courseId
            });

            if (confirmResp.data && confirmResp.data.success) {
              onSuccess();
            } else {
              setError(confirmResp.data?.message || 'Payment confirmed but enrollment failed');
            }
          } catch (err) {
            setError(err.response?.data?.message || 'Error confirming payment');
          }
        },
        prefill: {
          name: '',
          email: ''
        },
        theme: { color: '#3399cc' }
      };

      // eslint-disable-next-line no-undef
      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      setError(err.response?.data?.message || 'Payment failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-2">{courseTitle}</h3>
        <p className="text-2xl font-bold text-primary-600">₹{coursePrice}</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      <div className="flex gap-4">
        <button
          onClick={handlePay}
          disabled={loading}
          className="btn-primary flex-1"
        >
          {loading ? 'Processing...' : `Pay ₹${coursePrice}`}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="btn-secondary"
        >
          Cancel
        </button>
      </div>

      <p className="text-xs text-gray-500 text-center">Razorpay payment</p>
    </div>
  );
};

const PaymentModal = ({ isOpen, onClose, courseId, courseTitle, coursePrice, onSuccess }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Complete Payment</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <PaymentForm
          courseId={courseId}
          courseTitle={courseTitle}
          coursePrice={coursePrice}
          onSuccess={onSuccess}
          onCancel={onClose}
        />
      </div>
    </div>
  );
};

export default PaymentModal;
