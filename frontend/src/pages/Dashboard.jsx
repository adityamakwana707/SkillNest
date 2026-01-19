import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import LessonPlayer from '../components/LessonPlayer';
import CertificateButton from '../components/CertificateButton';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const Dashboard = () => {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  
  useEffect(() => {
    if (isAdmin) {
      navigate('/admin', { replace: true });
    }
  }, [isAdmin, navigate]);
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedLesson, setSelectedLesson] = useState(null);

  useEffect(() => {
    fetchEnrollments();
  }, []);

  const fetchEnrollments = async () => {
    setLoading(true);
    setError('');
    
    try {
      const response = await axios.get(`${API_URL}/enrollments/me`);
      setEnrollments(response.data);
    } catch (err) {
      setError('Failed to load enrollments');
      console.error('Error fetching enrollments:', err);
    } finally {
      setLoading(false);
    }
  };

  const updateProgress = async (enrollmentId, lessonId, completed) => {
    try {
      await axios.put(`${API_URL}/enrollments/${enrollmentId}/progress`, {
        lessonId,
        completed
      });
      fetchEnrollments(); // Refresh to get updated progress
    } catch (err) {
      console.error('Error updating progress:', err);
    }
  };

  const handleLessonClick = (enrollment) => {
    const course = enrollment.courseId;
    setSelectedCourse(course);
    setSelectedLesson(course.lessons?.[0] || null);
  };

  const calculateProgress = (enrollment) => {
    const course = enrollment.courseId;
    if (!course || !course.lessons || course.lessons.length === 0) return 0;
    
    const progress = enrollment.progress || {};
    const completedLessons = course.lessons.filter(
      lesson => progress[lesson._id?.toString()] === true || progress[lesson._id] === true
    ).length;
    
    return Math.round((completedLessons / course.lessons.length) * 100);
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (selectedCourse && selectedLesson) {
    const enrollment = enrollments.find(e => {
      const courseId = e.courseId?._id || e.courseId;
      return courseId && (courseId === selectedCourse._id || courseId.toString() === selectedCourse._id?.toString());
    });
    
    return (
      <LessonPlayer
        course={selectedCourse}
        lesson={selectedLesson}
        enrollment={enrollment}
        progress={enrollment?.progress || {}}
        onProgressUpdate={updateProgress}
        onBack={() => {
          setSelectedCourse(null);
          setSelectedLesson(null);
        }}
      />
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold mb-2">My Dashboard</h1>
      <p className="text-gray-600 mb-8">Welcome back, {user?.name}!</p>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      {enrollments.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-gray-600 text-lg mb-4">You haven't enrolled in any courses yet.</p>
          <Link to="/courses" className="btn-primary">
            Browse Courses
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {enrollments
            .filter((enrollment) => enrollment.courseId) // Filter out enrollments with null courseId
            .map((enrollment) => {
              const course = enrollment.courseId;
              const progress = calculateProgress(enrollment);
              
              if (!course) return null; // Additional safety check
              
              return (
                <div key={enrollment._id} className="card hover:shadow-lg transition-shadow">
                  {course.thumbnailUrl && (
                    <img
                      src={course.thumbnailUrl}
                      alt={course.title || 'Course thumbnail'}
                      className="w-full h-40 object-cover rounded-t-lg -mt-6 -mx-6 mb-4"
                    />
                  )}
                  
                  <h3 className="text-xl font-semibold mb-2">{course.title || 'Course'}</h3>
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                    {course.description || 'No description available'}
                  </p>
                
                <div className="mb-4">
                  <div className="flex items-center justify-between text-sm mb-2">
                    <span className="text-gray-600">Progress</span>
                    <span className="font-semibold">{progress}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-primary-600 h-2 rounded-full transition-all"
                      style={{ width: `${progress}%` }}
                    ></div>
                  </div>
                </div>
                
                <button
                  onClick={() => handleLessonClick(enrollment)}
                  className="btn-primary w-full"
                >
                  Continue Learning
                </button>
                
                <CertificateButton
                  enrollmentId={enrollment._id}
                  progress={progress}
                  totalLessons={course.lessons?.length || 0}
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
