import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const AdminPanel = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('courses');
  const [courses, setCourses] = useState([]);
  const [users, setUsers] = useState([]);
  const [reports, setReports] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showCourseForm, setShowCourseForm] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);

  const [courseForm, setCourseForm] = useState({
    title: '',
    description: '',
    price: 0,
    category: '',
    difficulty: 'beginner',
    thumbnailUrl: '',
    instructor: '',
    lessons: []
  });

  const [lessonForm, setLessonForm] = useState({
    title: '',
    contentHtml: '',
    videoUrl: '',
    order: 0
  });

  useEffect(() => {
    if (activeTab === 'courses') {
      fetchCourses();
    } else if (activeTab === 'users') {
      fetchUsers();
    } else if (activeTab === 'reports') {
      fetchReports();
    }
  }, [activeTab]);

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/courses?limit=1000`);
      // Handle both old format (array) and new format (object with courses)
      setCourses(response.data.courses || response.data);
    } catch (err) {
      setError('Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/admin/users`);
      setUsers(response.data);
    } catch (err) {
      setError('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const fetchReports = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/admin/reports`);
      setReports(response.data);
    } catch (err) {
      setError('Failed to load reports');
    } finally {
      setLoading(false);
    }
  };

  const handleCourseSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    try {
      if (editingCourse) {
        await axios.put(`${API_URL}/courses/${editingCourse._id}`, courseForm);
      } else {
        await axios.post(`${API_URL}/courses`, courseForm);
      }
      
      setShowCourseForm(false);
      setEditingCourse(null);
      setCourseForm({
        title: '',
        description: '',
        price: 0,
        category: '',
        difficulty: 'beginner',
        thumbnailUrl: '',
        lessons: []
      });
      fetchCourses();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save course');
    }
  };

  const handleDeleteCourse = async (courseId) => {
    if (!window.confirm('Are you sure you want to delete this course?')) return;
    
    try {
      await axios.delete(`${API_URL}/courses/${courseId}`);
      fetchCourses();
    } catch (err) {
      setError('Failed to delete course');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user? This will also delete all their enrollments.')) return;
    
    try {
      await axios.delete(`${API_URL}/admin/users/${userId}`);
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete user');
    }
  };

  const handleEditCourse = (course) => {
    setEditingCourse(course);
    setCourseForm({
      title: course.title,
      description: course.description,
      price: course.price,
      category: course.category,
      difficulty: course.difficulty,
      thumbnailUrl: course.thumbnailUrl || '',
      lessons: course.lessons || []
    });
    setShowCourseForm(true);
  };

  const addLesson = () => {
    if (!lessonForm.title || !lessonForm.contentHtml) {
      alert('Please fill in lesson title and content');
      return;
    }
    
    const newLesson = {
      ...lessonForm,
      order: courseForm.lessons.length
    };
    
    setCourseForm({
      ...courseForm,
      lessons: [...courseForm.lessons, newLesson]
    });
    
    setLessonForm({
      title: '',
      contentHtml: '',
      videoUrl: '',
      order: courseForm.lessons.length + 1
    });
  };

  const removeLesson = (index) => {
    setCourseForm({
      ...courseForm,
      lessons: courseForm.lessons.filter((_, i) => i !== index)
    });
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold mb-8">Admin Panel</h1>
      <p className="text-gray-600 mb-6">Welcome, {user?.name}</p>

      <div className="border-b border-gray-200 mb-6">
        <nav className="flex gap-4">
          <button
            onClick={() => setActiveTab('courses')}
            className={`py-2 px-4 border-b-2 font-medium ${
              activeTab === 'courses'
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Courses
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`py-2 px-4 border-b-2 font-medium ${
              activeTab === 'users'
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Users
          </button>
          <button
            onClick={() => setActiveTab('reports')}
            className={`py-2 px-4 border-b-2 font-medium ${
              activeTab === 'reports'
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Reports
          </button>
        </nav>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      {loading && (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
        </div>
      )}

      {activeTab === 'courses' && !loading && (
        <div>
          <button
            onClick={() => {
              setEditingCourse(null);
              setCourseForm({
                title: '',
                description: '',
                price: 0,
                category: '',
                difficulty: 'beginner',
                thumbnailUrl: '',
                lessons: []
              });
              setShowCourseForm(true);
            }}
            className="btn-primary mb-6"
          >
            Add New Course
          </button>

          {showCourseForm && (
            <div className="card mb-6">
              <h2 className="text-2xl font-bold mb-4">
                {editingCourse ? 'Edit Course' : 'Create New Course'}
              </h2>
              <form onSubmit={handleCourseSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Title</label>
                    <input
                      type="text"
                      required
                      value={courseForm.title}
                      onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Price</label>
                    <input
                      type="number"
                      required
                      min="0"
                      value={courseForm.price}
                      onChange={(e) => setCourseForm({ ...courseForm, price: Number(e.target.value) })}
                      className="input-field"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Instructor Name</label>
                  <input
                    type="text"
                    required
                    value={courseForm.instructor}
                    onChange={(e) => setCourseForm({ ...courseForm, instructor: e.target.value })}
                    className="input-field"
                    placeholder="e.g., John Doe"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Description</label>
                  <textarea
                    required
                    rows="4"
                    value={courseForm.description}
                    onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })}
                    className="input-field"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Category</label>
                    <input
                      type="text"
                      required
                      value={courseForm.category}
                      onChange={(e) => setCourseForm({ ...courseForm, category: e.target.value })}
                      className="input-field"
                      placeholder="e.g., Web Development"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Difficulty</label>
                    <select
                      required
                      value={courseForm.difficulty}
                      onChange={(e) => setCourseForm({ ...courseForm, difficulty: e.target.value })}
                      className="input-field"
                    >
                      <option value="beginner">Beginner</option>
                      <option value="intermediate">Intermediate</option>
                      <option value="advanced">Advanced</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Thumbnail URL</label>
                  <input
                    type="url"
                    value={courseForm.thumbnailUrl}
                    onChange={(e) => setCourseForm({ ...courseForm, thumbnailUrl: e.target.value })}
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Lessons</label>
                  <div className="space-y-4 mb-4">
                    {courseForm.lessons.map((lesson, index) => (
                      <div key={index} className="border p-4 rounded-lg">
                        <div className="flex justify-between mb-2">
                          <strong>Lesson {index + 1}: {lesson.title}</strong>
                          <button
                            type="button"
                            onClick={() => removeLesson(index)}
                            className="text-red-600 hover:text-red-800"
                          >
                            Remove
                          </button>
                        </div>
                        <p className="text-sm text-gray-600">{lesson.contentHtml.substring(0, 100)}...</p>
                      </div>
                    ))}
                  </div>

                  <div className="border p-4 rounded-lg space-y-3">
                    <h4 className="font-semibold">Add New Lesson</h4>
                    <input
                      type="text"
                      placeholder="Lesson Title"
                      value={lessonForm.title}
                      onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })}
                      className="input-field"
                    />
                    <textarea
                      placeholder="Lesson Content (HTML)"
                      rows="3"
                      value={lessonForm.contentHtml}
                      onChange={(e) => setLessonForm({ ...lessonForm, contentHtml: e.target.value })}
                      className="input-field"
                    />
                    <input
                      type="url"
                      placeholder="Video URL (optional)"
                      value={lessonForm.videoUrl}
                      onChange={(e) => setLessonForm({ ...lessonForm, videoUrl: e.target.value })}
                      className="input-field"
                    />
                    <button
                      type="button"
                      onClick={addLesson}
                      className="btn-secondary"
                    >
                      Add Lesson
                    </button>
                  </div>
                </div>

                <div className="flex gap-4">
                  <button type="submit" className="btn-primary">
                    {editingCourse ? 'Update Course' : 'Create Course'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowCourseForm(false);
                      setEditingCourse(null);
                    }}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => (
              <div key={course._id} className="card">
                {course.thumbnailUrl && (
                  <img
                    src={course.thumbnailUrl}
                    alt={course.title}
                    className="w-full h-40 object-cover rounded-lg mb-4"
                  />
                )}
                <h3 className="text-xl font-semibold mb-2">{course.title}</h3>
                <p className="text-gray-600 text-sm mb-4 line-clamp-2">{course.description}</p>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEditCourse(course)}
                    className="btn-secondary flex-1 text-sm"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteCourse(course._id)}
                    className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 text-sm"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'users' && !loading && (
        <div className="card overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3 px-4">Name</th>
                <th className="text-left py-3 px-4">Email</th>
                <th className="text-left py-3 px-4">Role</th>
                <th className="text-left py-3 px-4">Joined</th>
                <th className="text-left py-3 px-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id} className="border-b">
                  <td className="py-3 px-4">{u.name}</td>
                  <td className="py-3 px-4">{u.email}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded text-xs ${
                      u.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    {new Date(u.createdAt).toLocaleDateString()}
                  </td>
                  <td className="py-3 px-4">
                    <button
                      onClick={() => handleDeleteUser(u._id)}
                      className="text-red-600 hover:text-red-800 text-sm font-medium"
                      disabled={u._id === user?.id}
                      title={u._id === user?.id ? 'Cannot delete your own account' : 'Delete user'}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'reports' && !loading && reports && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="card">
            <h3 className="text-lg font-semibold mb-2">Total Users</h3>
            <p className="text-3xl font-bold text-primary-600">{reports.totalUsers}</p>
          </div>
          <div className="card">
            <h3 className="text-lg font-semibold mb-2">Total Courses</h3>
            <p className="text-3xl font-bold text-primary-600">{reports.totalCourses}</p>
          </div>
          <div className="card">
            <h3 className="text-lg font-semibold mb-2">Total Enrollments</h3>
            <p className="text-3xl font-bold text-primary-600">{reports.totalEnrollments}</p>
          </div>
          
          {reports.topCourses && reports.topCourses.length > 0 && (
            <div className="card md:col-span-3">
              <h3 className="text-lg font-semibold mb-4">Top Enrolled Courses</h3>
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2">Course</th>
                    <th className="text-left py-2">Enrollments</th>
                  </tr>
                </thead>
                <tbody>
                  {reports.topCourses.map((item, index) => (
                    <tr key={index} className="border-b">
                      <td className="py-2">{item.courseTitle}</td>
                      <td className="py-2">{item.enrollments}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminPanel;
