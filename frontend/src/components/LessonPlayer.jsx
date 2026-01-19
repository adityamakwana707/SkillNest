import { useState } from 'react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const LessonPlayer = ({ course, lesson, enrollment, progress, onProgressUpdate, onBack }) => {
  const [currentLessonIndex, setCurrentLessonIndex] = useState(
    course.lessons.findIndex(l => l._id === lesson._id)
  );
  const [currentLesson, setCurrentLesson] = useState(lesson);

  const sortedLessons = [...course.lessons].sort((a, b) => a.order - b.order);

  const handleLessonChange = (index) => {
    setCurrentLessonIndex(index);
    setCurrentLesson(sortedLessons[index]);
  };

  const handleToggleComplete = async () => {
    if (!enrollment) return;
    
    const lessonId = currentLesson._id?.toString() || currentLesson._id;
    const isCompleted = progress[lessonId] === true || progress[currentLesson._id] === true;
    await onProgressUpdate(enrollment._id, lessonId, !isCompleted);
  };

  const handleNext = () => {
    if (currentLessonIndex < sortedLessons.length - 1) {
      handleLessonChange(currentLessonIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentLessonIndex > 0) {
      handleLessonChange(currentLessonIndex - 1);
    }
  };

  const lessonId = currentLesson._id?.toString() || currentLesson._id;
  const isCompleted = progress[lessonId] === true || progress[currentLesson._id] === true;

  return (
    <div className="container mx-auto px-4 py-8">
      <button
        onClick={onBack}
        className="text-primary-600 hover:text-primary-700 mb-6 flex items-center gap-2"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Back to Dashboard
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-1">
          <div className="card sticky top-24">
            <h2 className="text-lg font-bold mb-4">Lessons</h2>
            <div className="space-y-2">
              {sortedLessons.map((l, index) => (
                <button
                  key={l._id}
                  onClick={() => handleLessonChange(index)}
                  className={`w-full text-left p-3 rounded-lg transition-colors ${
                    index === currentLessonIndex
                      ? 'bg-primary-100 text-primary-900 border-2 border-primary-500'
                      : progress[l._id]
                      ? 'bg-green-50 text-green-900 hover:bg-green-100'
                      : 'bg-gray-50 hover:bg-gray-100'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Lesson {index + 1}</span>
                    {(progress[l._id?.toString()] || progress[l._id]) && (
                      <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    )}
                  </div>
                  <p className="text-xs mt-1 truncate">{l.title}</p>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-3">
          <div className="card">
            <div className="mb-6">
              <div className="flex items-center justify-between mb-4">
                <h1 className="text-3xl font-bold">{currentLesson.title}</h1>
                <span className="text-sm text-gray-600">
                  Lesson {currentLessonIndex + 1} of {sortedLessons.length}
                </span>
              </div>
              
              {currentLesson.videoUrl && (
                <div className="mb-6 aspect-video bg-gray-900 rounded-lg flex items-center justify-center">
                  <iframe
                    src={currentLesson.videoUrl}
                    className="w-full h-full rounded-lg"
                    allowFullScreen
                    title={currentLesson.title}
                  />
                </div>
              )}

              <div
                className="prose max-w-none mb-6"
                dangerouslySetInnerHTML={{ __html: currentLesson.contentHtml }}
              />

              <div className="flex items-center justify-between pt-6 border-t border-gray-200">
                <button
                  onClick={handleToggleComplete}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
                    isCompleted
                      ? 'bg-green-100 text-green-800 hover:bg-green-200'
                      : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                  }`}
                >
                  {isCompleted ? (
                    <>
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      Completed
                    </>
                  ) : (
                    <>
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      Mark as Complete
                    </>
                  )}
                </button>

                <div className="flex gap-4">
                  <button
                    onClick={handlePrevious}
                    disabled={currentLessonIndex === 0}
                    className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>
                  <button
                    onClick={handleNext}
                    disabled={currentLessonIndex === sortedLessons.length - 1}
                    className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LessonPlayer;
