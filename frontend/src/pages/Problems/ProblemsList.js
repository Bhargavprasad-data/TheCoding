import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { 
  Code, 
  Search, 
  Filter, 
  ChevronDown,
  Clock,
  Users,
  TrendingUp
} from 'lucide-react';
import { fetchProblems, setFilters, clearFilters } from '../../slices/problemSlice';
import Card from '../../components/UI/Card';
import Button from '../../components/UI/Button';
import Badge from '../../components/UI/Badge';
import LoadingSpinner from '../../components/UI/LoadingSpinner';

const ProblemsList = () => {
  const dispatch = useDispatch();
  const { problems, loading, filters, pagination } = useSelector((state) => state.problems);
  
  const [showFilters, setShowFilters] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const difficulties = ['easy', 'medium', 'hard'];
  const categories = ['dsa', 'algorithms', 'data-structures', 'dynamic-programming', 'graph', 'string', 'math'];

  useEffect(() => {
    // Load problems when component mounts
    loadProblems();
  }, [filters]);

  useEffect(() => {
    // Debounce search
    const timer = setTimeout(() => {
      if (searchTerm !== filters.search) {
        dispatch(setFilters({ search: searchTerm }));
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [searchTerm, filters.search, dispatch]);

  const loadProblems = async () => {
    try {
      await dispatch(fetchProblems(filters)).unwrap();
    } catch (error) {
      console.error('Error loading problems:', error);
    }
  };

  const handleFilterChange = (filterType, value) => {
    dispatch(setFilters({ [filterType]: value }));
  };

  const handleClearFilters = () => {
    dispatch(clearFilters());
    setSearchTerm('');
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'easy':
        return 'success';
      case 'medium':
        return 'warning';
      case 'hard':
        return 'error';
      default:
        return 'primary';
    }
  };

  const getCategoryColor = (category) => {
    const colors = ['primary', 'secondary', 'success', 'warning', 'error', 'info'];
    const index = categories.indexOf(category) % colors.length;
    return colors[index];
  };

  if (loading && (Array.isArray(problems) ? problems : []).length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Practice Problems</h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Improve your coding skills with our curated collection of problems
          </p>
        </div>

        {/* Search and Filters */}
        <div className="mb-6">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search problems..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              />
            </div>

            {/* Filter Toggle */}
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center space-x-2"
            >
              <Filter className="h-4 w-4" />
              <span>Filters</span>
              <ChevronDown className={`h-4 w-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
            </Button>

            {/* Clear Filters */}
            {(filters.difficulty || filters.category) && (
              <Button variant="outline" onClick={handleClearFilters}>
                Clear Filters
              </Button>
            )}
          </div>

          {/* Filters Panel */}
          {showFilters && (
            <div className="mt-4 p-4 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Difficulty Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Difficulty
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {difficulties.map((difficulty) => (
                      <button
                        key={difficulty}
                        onClick={() => handleFilterChange('difficulty', filters.difficulty === difficulty ? '' : difficulty)}
                        className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                          filters.difficulty === difficulty
                            ? 'bg-primary-100 text-primary-800 dark:bg-primary-900 dark:text-primary-200'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600'
                        }`}
                      >
                        {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Category Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Category
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {categories.map((category) => (
                                               <button
                           key={category}
                           onClick={() => handleFilterChange('category', filters.category === category ? '' : category)}
                           className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                             filters.category === category
                               ? 'bg-primary-100 text-primary-800 dark:bg-primary-900 dark:text-primary-200'
                               : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600'
                           }`}
                         >
                           {category.charAt(0).toUpperCase() + category.slice(1)}
                         </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Problems Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {(Array.isArray(problems) ? problems : []).map((problem) => (
            <Card key={problem.id} className="hover:shadow-lg transition-shadow">
              <div className="p-6">
                {/* Problem Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                      <Link 
                        to={`/problems/${problem.slug || problem.id}`}
                        className="hover:text-primary-600 transition-colors"
                      >
                        {problem.title}
                      </Link>
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                      {problem.description}
                    </p>
                  </div>
                </div>

                {/* Problem Meta */}
                <div className="flex items-center space-x-2 mb-4">
                  <Badge variant={getDifficultyColor(problem.difficulty)}>
                    {problem.difficulty}
                  </Badge>
                  {problem.category && (
                    <Badge variant={getCategoryColor(problem.category)}>
                      {problem.category}
                    </Badge>
                  )}
                </div>

                {/* Problem Stats */}
                <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-1">
                      <Users className="h-4 w-4" />
                      <span>{problem.submissions || 0}</span>
                    </div>
                    {problem.successRate > 0 && (
                      <div className="flex items-center space-x-1">
                        <TrendingUp className="h-4 w-4" />
                        <span>{problem.successRate}%</span>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center space-x-1">
                    <Clock className="h-4 w-4" />
                    <span>{problem.timeLimit || 1000}ms</span>
                  </div>
                </div>

                {/* Action Button */}
                <div className="mt-4">
                  <Link 
                    to={`/problems/${problem.slug || problem.id}`}
                    className="w-full"
                  >
                    <Button className="w-full">
                      <Code className="h-4 w-4 mr-2" />
                      Solve Problem
                    </Button>
                  </Link>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Empty State */}
        {(Array.isArray(problems) ? problems : []).length === 0 && !loading && (
          <div className="text-center py-12">
            <Code className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              No problems found
            </h3>
            <p className="text-gray-500 dark:text-gray-400">
              Try adjusting your search or filters to find what you're looking for.
            </p>
          </div>
        )}

        {/* Loading State */}
        {loading && (Array.isArray(problems) ? problems : []).length > 0 && (
          <div className="text-center py-8">
            <LoadingSpinner />
          </div>
        )}
      </div>
    </div>
  );
};

export default ProblemsList;
