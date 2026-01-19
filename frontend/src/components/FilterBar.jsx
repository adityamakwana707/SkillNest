import { useState } from 'react';

const FilterBar = ({ onFilterChange }) => {
  const [filters, setFilters] = useState({
    category: '',
    difficulty: '',
    search: '',
    minPrice: '',
    maxPrice: ''
  });

  const handleChange = (e) => {
    const newFilters = {
      ...filters,
      [e.target.name]: e.target.value
    };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const clearFilters = () => {
    const emptyFilters = {
      category: '',
      difficulty: '',
      search: '',
      minPrice: '',
      maxPrice: ''
    };
    setFilters(emptyFilters);
    onFilterChange(emptyFilters);
  };

  return (
    <div className="card mb-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <input
          type="text"
          name="search"
          placeholder="Search courses..."
          value={filters.search}
          onChange={handleChange}
          className="input-field"
        />
        
        <select
          name="category"
          value={filters.category}
          onChange={handleChange}
          className="input-field"
        >
          <option value="">All Categories</option>
          <option value="Web Development">Web Development</option>
          <option value="Data Science">Data Science</option>
          <option value="Mobile Development">Mobile Development</option>
          <option value="Design">Design</option>
          <option value="Business">Business</option>
          <option value="Marketing">Marketing</option>
        </select>
        
        <select
          name="difficulty"
          value={filters.difficulty}
          onChange={handleChange}
          className="input-field"
        >
          <option value="">All Levels</option>
          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="advanced">Advanced</option>
        </select>
        
        <input
          type="number"
          name="minPrice"
          placeholder="Min Price"
          value={filters.minPrice}
          onChange={handleChange}
          className="input-field"
        />
        
        <input
          type="number"
          name="maxPrice"
          placeholder="Max Price"
          value={filters.maxPrice}
          onChange={handleChange}
          className="input-field"
        />
      </div>
      
      <button
        onClick={clearFilters}
        className="mt-4 text-primary-600 hover:text-primary-700 text-sm"
      >
        Clear Filters
      </button>
    </div>
  );
};

export default FilterBar;
