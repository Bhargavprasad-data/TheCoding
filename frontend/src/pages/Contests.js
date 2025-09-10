import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { 
  Trophy, 
  Calendar, 
  Clock, 
  Users, 
  Search, 
  Filter,
  Plus,
  Eye,
  Edit,
  Trash2,
  Star,
  Award,
  Target,
  TrendingUp
} from 'lucide-react';
import Card from '../components/UI/Card';
import Button from '../components/UI/Button';
import Badge from '../components/UI/Badge';
import contestService from '../services/contestService';

const Contests = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [sortBy, setSortBy] = useState('date');

  const [contests, setContests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const res = await contestService.getContests({ limit: 100 });
        const data = res?.data || res || [];
        setContests(Array.isArray(data) ? data : []);
      } catch (e) {
        setError('Failed to load contests');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const contestStatuses = [
    { value: 'all', label: 'All Status' },
    { value: 'upcoming', label: 'Upcoming' },
    { value: 'ongoing', label: 'Ongoing' },
    { value: 'completed', label: 'Completed' }
  ];

  const sortOptions = [
    { value: 'date', label: 'Start Date' },
    { value: 'participants', label: 'Participants' },
    { value: 'duration', label: 'Duration' },
    { value: 'difficulty', label: 'Difficulty' }
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'upcoming':
        return 'warning';
      case 'ongoing':
        return 'success';
      case 'completed':
        return 'secondary';
      default:
        return 'secondary';
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'easy':
        return 'success';
      case 'medium':
        return 'warning';
      case 'hard':
        return 'error';
      case 'mixed':
        return 'info';
      default:
        return 'secondary';
    }
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case 'weekly':
        return 'primary';
      case 'monthly':
        return 'warning';
      case 'special':
        return 'error';
      case 'beginner':
        return 'success';
      default:
        return 'secondary';
    }
  };

  const filteredContests = contests
    .filter(contest => 
      (filterStatus === 'all' || contest.status === filterStatus) &&
      (contest.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
       contest.description.toLowerCase().includes(searchTerm.toLowerCase()))
    )
    .sort((a, b) => {
      switch (sortBy) {
        case 'date':
          return new Date(a.startTime) - new Date(b.startTime);
        case 'participants':
          return b.currentParticipants - a.currentParticipants;
        case 'duration':
          return b.duration - a.duration;
        case 'difficulty':
          const difficultyOrder = { 'easy': 1, 'medium': 2, 'hard': 3, 'mixed': 4 };
          return difficultyOrder[a.difficulty] - difficultyOrder[b.difficulty];
        default:
          return 0;
      }
    });

  const handleRegister = (contest) => {
    // Mock registration functionality
    console.log(`Registering for contest: ${contest.title}`);
    // In real implementation, this would make an API call
  };

  const handleView = (contest) => {
    // Mock view functionality
    console.log(`Viewing contest: ${contest.title}`);
    // In real implementation, this would navigate to contest detail page
  };

  const handleJoin = (contest) => {
    // Mock join functionality
    console.log(`Joining contest: ${contest.title}`);
    // In real implementation, this would navigate to contest interface
  };

  const formatDuration = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  const formatDateTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const isRegistrationOpen = (contest) => {
    return new Date() < new Date(contest.registrationDeadline);
  };

  const isContestStarted = (contest) => {
    return new Date() >= new Date(contest.startTime);
  };

  const isContestEnded = (contest) => {
    return new Date() >= new Date(contest.endTime);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Coding Contests
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Participate in coding challenges, compete with others, and win prizes.
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card className="bg-gradient-to-r from-blue-500 to-blue-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Total Contests</p>
              <p className="text-2xl font-bold">{contests.length}</p>
            </div>
            <Trophy className="h-8 w-8 opacity-90" />
          </div>
        </Card>
        
        <Card className="bg-gradient-to-r from-green-500 to-green-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Upcoming</p>
              <p className="text-2xl font-bold">
                {contests.filter(c => c.status === 'upcoming').length}
              </p>
            </div>
            <Clock className="h-8 w-8 opacity-90" />
          </div>
        </Card>
        
        <Card className="bg-gradient-to-r from-purple-500 to-purple-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Ongoing</p>
              <p className="text-2xl font-bold">
                {contests.filter(c => c.status === 'ongoing').length}
              </p>
            </div>
            <TrendingUp className="h-8 w-8 opacity-90" />
          </div>
        </Card>
        
        <Card className="bg-gradient-to-r from-orange-500 to-orange-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Total Participants</p>
              <p className="text-2xl font-bold">
                {contests.reduce((sum, c) => sum + (c.currentParticipants || 0), 0)}
              </p>
            </div>
            <Users className="h-8 w-8 opacity-90" />
          </div>
        </Card>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search contests..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        
        <select
          className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          {contestStatuses.map(status => (
            <option key={status.value} value={status.value}>{status.label}</option>
          ))}
        </select>
        
        <select
          className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
        >
          {sortOptions.map(option => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
      </div>

      {/* Contests Grid */}
      {filteredContests.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredContests.map((contest) => (
            <Card key={contest.id} className="hover:shadow-lg transition-shadow">
              <Card.Content className="p-6">
                {/* Contest Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-2">
                    <Trophy className="h-6 w-6 text-primary-600" />
                    <Badge variant={getCategoryColor(contest.category)} size="sm">
                      {contest.category}
                    </Badge>
                  </div>
                  <Badge variant={getStatusColor(contest.status)} size="sm">
                    {contest.status}
                  </Badge>
                </div>

                {/* Contest Title */}
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                  {contest.title}
                </h3>

                {/* Description */}
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  {contest.description}
                </p>

                {/* Contest Details */}
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="flex items-center text-sm text-gray-500">
                    <Calendar className="h-4 w-4 mr-2" />
                    <span>Start: {formatDateTime(contest.startTime)}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-500">
                    <Clock className="h-4 w-4 mr-2" />
                    <span>Duration: {formatDuration(contest.duration)}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-500">
                    <Target className="h-4 w-4 mr-2" />
                    <span>Problems: {contest.problems}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-500">
                    <Users className="h-4 w-4 mr-2" />
                    <span>{contest.currentParticipants}/{contest.maxParticipants}</span>
                  </div>
                </div>

                {/* Difficulty and Prizes */}
                <div className="flex items-center justify-between mb-4">
                  <Badge variant={getDifficultyColor(contest.difficulty)} size="sm">
                    {contest.difficulty}
                  </Badge>
                  <div className="text-sm text-gray-500">
                    <Star className="h-4 w-4 inline mr-1" />
                    Prizes Available
                  </div>
                </div>

                {/* Prizes Preview */}
                <div className="mb-4">
                  <p className="text-xs text-gray-500 mb-1">Top Prizes:</p>
                  <div className="flex flex-wrap gap-1">
                    {contest.prizes.slice(0, 3).map((prize, index) => (
                      <span key={index} className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded">
                        {prize}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => handleView(contest)}
                    className="flex-1"
                  >
                    <Eye className="h-4 w-4 mr-2" />
                    View Details
                  </Button>
                  
                  {contest.status === 'upcoming' && !contest.isRegistered && isRegistrationOpen(contest) && (
                    <Button 
                      variant="primary" 
                      size="sm" 
                      onClick={() => handleRegister(contest)}
                      className="flex-1"
                    >
                      Register
                    </Button>
                  )}
                  
                  {contest.status === 'upcoming' && contest.isRegistered && (
                    <Button 
                      variant="success" 
                      size="sm" 
                      className="flex-1"
                      disabled
                    >
                      Registered
                    </Button>
                  )}
                  
                  {contest.status === 'ongoing' && contest.isRegistered && (
                    <Button 
                      variant="primary" 
                      size="sm" 
                      onClick={() => handleJoin(contest)}
                      className="flex-1"
                    >
                      Join Contest
                    </Button>
                  )}
                  
                  {contest.status === 'completed' && contest.isRegistered && (
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="flex-1"
                    >
                      View Results
                    </Button>
                  )}
                </div>

                {/* Registration Deadline Warning */}
                {contest.status === 'upcoming' && !contest.isRegistered && isRegistrationOpen(contest) && (
                  <div className="mt-3 text-xs text-orange-600 bg-orange-50 dark:bg-orange-900/20 p-2 rounded">
                    ⏰ Registration closes: {formatDateTime(contest.registrationDeadline)}
                  </div>
                )}
              </Card.Content>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <Card.Content>
            <div className="text-center py-12">
              <Trophy className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                No Contests Found
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                {searchTerm || filterStatus !== 'all' 
                  ? 'Try adjusting your search or filters.'
                  : 'Check back later for upcoming contests!'
                }
              </p>
              {(searchTerm || filterStatus !== 'all') && (
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setSearchTerm('');
                    setFilterStatus('all');
                  }}
                >
                  Clear Filters
                </Button>
              )}
            </div>
          </Card.Content>
        </Card>
      )}

      {/* Quick Actions */}
      <div className="mt-12">
        <Card>
          <Card.Header>
            <Card.Title>Quick Actions</Card.Title>
          </Card.Header>
          <Card.Content>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Button variant="outline" className="h-20 flex flex-col items-center justify-center">
                <Trophy className="h-6 w-6 mb-2" />
                <span>View Results</span>
              </Button>
              <Button variant="outline" className="h-20 flex flex-col items-center justify-center">
                <Award className="h-6 w-6 mb-2" />
                <span>My Achievements</span>
              </Button>
              <Button variant="outline" className="h-20 flex flex-col items-center justify-center">
                <TrendingUp className="h-6 w-6 mb-2" />
                <span>Leaderboard</span>
              </Button>
            </div>
          </Card.Content>
        </Card>
      </div>
    </div>
  );
};

export default Contests;
