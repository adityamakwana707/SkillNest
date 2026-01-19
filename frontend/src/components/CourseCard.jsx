import { Link } from 'react-router-dom';

const CourseCard = ({ course }) => {
  const difficultyColors = {
    beginner: 'bg-green-100 text-green-800',
    intermediate: 'bg-yellow-100 text-yellow-800',
    advanced: 'bg-red-100 text-red-800'
  };

  return (
    <Link to={`/courses/${course.slug}`} className="block">
      <div className="card hover:shadow-lg transition-shadow h-full flex flex-col">
        {course.thumbnailUrl && (
          <img
            src={course.thumbnailUrl}
            alt={course.title}
            className="w-full h-48 object-cover rounded-t-lg"
          />
        )}
        <div className="flex-grow p-4">
          <div className="flex items-center justify-between mb-2">
            <span className={`px-2 py-1 rounded text-xs font-semibold ${difficultyColors[course.difficulty] || 'bg-gray-100 text-gray-800'}`}>
              {course.difficulty}
            </span>
            <span className="text-primary-600 font-bold">${course.price}</span>
          </div>
          <h3 className="text-xl font-semibold mb-2 line-clamp-2">{course.title}</h3>
          <p className="text-gray-600 text-sm mb-4 line-clamp-2">{course.description}</p>
          <div className="flex items-center justify-between text-sm text-gray-500">
            <span>{course.category}</span>
            <span>{course.lessons?.length || 0} lessons</span>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default CourseCard;
