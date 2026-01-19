import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const ViewCertificate = () => {
  const { enrollmentId } = useParams();

  useEffect(() => {
    const fetchCertificate = async () => {
      try {
        const response = await axios.get(`${API_URL}/certificates/${enrollmentId}`, {
          responseType: 'blob'
        });

        const blob = new Blob([response.data], { type: 'application/pdf' });
        const url = window.URL.createObjectURL(blob);
        window.open(url, '_blank');
      } catch (error) {
        console.error('Error loading certificate:', error);
        alert('Failed to load certificate. Please check the link.');
      }
    };

    if (enrollmentId) {
      fetchCertificate();
    }
  }, [enrollmentId]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Loading certificate...</p>
      </div>
    </div>
  );
};

export default ViewCertificate;
