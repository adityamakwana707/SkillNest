import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import EnrollmentButton from '../components/EnrollmentButton';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const CourseDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isEnrolled, setIsEnrolled] = useState(false);

  useEffect(() => {
    fetchCourse();
  }, [slug]);

  useEffect(() => {
    if (course && isAuthenticated) {
      checkEnrollment();
    }
  }, [course, isAuthenticated]);

  const fetchCourse = async () => {
    setLoading(true);
    setError('');
    
    try {
      const response = await axios.get(`${API_URL}/courses/slug/${slug}`);
      setCourse(response.data);
    } catch (err) {
      setError('Course not found');
      console.error('Error fetching course:', err);
    } finally {
      setLoading(false);
    }
  };

  const checkEnrollment = async () => {
    try {
      const response = await axios.get(`${API_URL}/enrollments/me`);
      const enrollments = response.data;
      const enrolled = enrollments.some(e => e.courseId._id === course._id || e.courseId === course._id);
      setIsEnrolled(enrolled);
    } catch (err) {
      console.error('Error checking enrollment:', err);
    }
  };

  const handleEnrollmentChange = () => {
    setIsEnrolled(true);
  };

  const difficultyColors = {
    beginner: 'bg-green-100 text-green-800',
    intermediate: 'bg-yellow-100 text-yellow-800',
    advanced: 'bg-red-100 text-red-800'
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading course...</p>
        </div>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="text-center">
          <p className="text-red-600 text-lg mb-4">{error || 'Course not found'}</p>
          <button onClick={() => navigate('/courses')} className="btn-primary">
            Back to Courses
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          {course.thumbnailUrl && (
            <img
              src={course.thumbnailUrl}
              alt={course.title}
              className="w-full h-64 object-cover rounded-lg mb-6"
            />
          )}
          
          <div className="card mb-6">
            <div className="flex items-center gap-4 mb-4">
              <span className={`px-3 py-1 rounded-full text-sm font-semibold ${difficultyColors[course.difficulty] || 'bg-gray-100 text-gray-800'}`}>
                {course.difficulty}
              </span>
              <span className="text-gray-600">{course.category}</span>
            </div>
            
            <h1 className="text-4xl font-bold mb-4">{course.title}</h1>
            {course.instructor && (
              <div className="mb-4 flex items-center gap-2">
                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                <span className="text-gray-700">
                  <strong>Instructor:</strong> {course.instructor}
                </span>
              </div>
            )}
            <p className="text-gray-700 text-lg mb-6 whitespace-pre-line">{course.description}</p>
          </div>

          <div className="card">
            <h2 className="text-2xl font-bold mb-6">Course Syllabus</h2>
            {course.lessons && course.lessons.length > 0 ? (
              <div className="space-y-4">
                {course.lessons
                  .sort((a, b) => a.order - b.order)
                  .map((lesson, index) => (
                    <div key={lesson._id} className="border-l-4 border-primary-500 pl-4 py-2">
                      <h3 className="font-semibold text-lg">
                        Lesson {index + 1}: {lesson.title}
                      </h3>
                    </div>
                  ))}
              </div>
            ) : (
              <p className="text-gray-600">No lessons available yet.</p>
            )}
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="card sticky top-24">
            <div className="mb-6">
              <div className="text-3xl font-bold text-primary-600 mb-2">
                ${course.price}
              </div>
              <p className="text-gray-600">
                {course.lessons?.length || 0} lessons
              </p>
            </div>

            <EnrollmentButton
              courseId={course._id}
              coursePrice={course.price}
              courseTitle={course.title}
              isEnrolled={isEnrolled}
              onEnrollmentChange={handleEnrollmentChange}
            />

            {isEnrolled && (
              <button
                onClick={() => navigate(`/dashboard`)}
                className="btn-primary w-full mt-4"
              >
                Go to Dashboard
              </button>
            )}

            <div className="mt-6 pt-6 border-t border-gray-200">
              <h3 className="font-semibold mb-2">Course Details</h3>
              <ul className="space-y-2 text-sm text-gray-600">
                <li><strong>Category:</strong> {course.category}</li>
                <li><strong>Difficulty:</strong> {course.difficulty}</li>
                <li><strong>Lessons:</strong> {course.lessons?.length || 0}</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseDetail;
