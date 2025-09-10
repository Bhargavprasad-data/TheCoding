import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { 
  Calendar, 
  Clock, 
  Users, 
  Trophy, 
  Award, 
  Target, 
  BarChart3, 
  Play, 
  CheckCircle, 
  XCircle, 
  Clock as ClockIcon,
  Code,
  FileText,
  Settings,
  Download,
  Upload,
  Eye,
  EyeOff
} from 'lucide-react';
import Card from '../../components/UI/Card';
import Button from '../../components/UI/Button';
import Badge from '../../components/UI/Badge';

const ContestDetail = () => {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState('overview');
  const [contest, setContest] = useState({
    id: id || '1',
    title: 'Weekly Contest #15',
    description: 'A challenging contest featuring algorithmic problems of varying difficulty levels. Test your problem-solving skills and compete with coders worldwide.',
    startTime: '2024-01-20T10:00:00Z',
    endTime: '2024-01-20T12:00:00Z',
    duration: 120,
    status: 'upcoming',
    participants: 1250,
    maxParticipants: 2000,
    problems: 4,
    difficulty: 'medium',
    prizes: [
      { rank: 1, amount: '$500', description: '1st Place' },
      { rank: 2, amount: '$300', description: '2nd Place' },
      { rank: 3, amount: '$200', description: '3rd Place' },
      { rank: 4, amount: '$100', description: '4th Place' },
      { rank: 5, amount: '$50', description: '5th Place' }
    ],
    rules: [
      'All submissions must be original work',
      'No external resources allowed during the contest',
      'Submissions are judged on correctness and efficiency',
      'Ties are broken by submission time',
      'Final decisions are made by the contest judges'
    ],
    isRegistered: false,
    isStarted: false,
    isEnded: false
  });

  const [problems, setProblems] = useState([
    {
      id: 1,
      title: 'Array Rotation',
      difficulty: 'easy',
      points: 100,
      solvedBy: 45,
      status: 'unsolved'
    },
    {
      id: 2,
      title: 'Binary Tree Traversal',
      difficulty: 'medium',
      points: 200,
      solvedBy: 23,
      status: 'unsolved'
    },
    {
      id: 3,
      title: 'Dynamic Programming Challenge',
      difficulty: 'hard',
      points: 300,
      solvedBy: 8,
      status: 'unsolved'
    },
    {
      id: 4,
      title: 'Graph Algorithms',
      difficulty: 'hard',
      points: 400,
      solvedBy: 5,
      status: 'unsolved'
    }
  ]);

  const [leaderboard, setLeaderboard] = useState([
    {
      rank: 1,
      username: 'code_master',
      score: 1000,
      problemsSolved: 4,
      penalty: 45,
      lastSubmission: '2 hours ago'
    },
    {
      rank: 2,
      username: 'algo_expert',
      score: 900,
      problemsSolved: 4,
      penalty: 67,
      lastSubmission: '2 hours ago'
    },
    {
      rank: 3,
      username: 'problem_solver',
      score: 800,
      problemsSolved: 3,
      penalty: 89,
      lastSubmission: '2 hours ago'
    },
    {
      rank: 4,
      username: 'coding_ninja',
      score: 700,
      problemsSolved: 3,
      penalty: 120,
      lastSubmission: '2 hours ago'
    },
    {
      rank: 5,
      username: 'algorithm_wizard',
      score: 600,
      problemsSolved: 2,
      penalty: 150,
      lastSubmission: '2 hours ago'
    }
  ]);

  const [mySubmissions, setMySubmissions] = useState([
    {
      id: 1,
      problem: 'Array Rotation',
      language: 'JavaScript',
      status: 'Accepted',
      score: 100,
      time: '15ms',
      memory: '42.5MB',
      submittedAt: '2 hours ago'
    },
    {
      id: 2,
      problem: 'Binary Tree Traversal',
      language: 'Python',
      status: 'Wrong Answer',
      score: 0,
      time: '25ms',
      memory: '38.2MB',
      submittedAt: '1 hour ago'
    }
  ]);

  const tabs = [
    { id: 'overview', label: 'Overview', icon: FileText },
    { id: 'problems', label: 'Problems', icon: Target },
    { id: 'leaderboard', label: 'Leaderboard', icon: BarChart3 },
    { id: 'submissions', label: 'My Submissions', icon: Code }
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'upcoming':
        return 'primary';
      case 'ongoing':
        return 'success';
      case 'ended':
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
      default:
        return 'secondary';
    }
  };

  const getProblemStatusColor = (status) => {
    switch (status) {
      case 'solved':
        return 'success';
      case 'attempted':
        return 'warning';
      case 'unsolved':
        return 'secondary';
      default:
        return 'secondary';
    }
  };

  const getSubmissionStatusColor = (status) => {
    switch (status) {
      case 'Accepted':
        return 'success';
      case 'Wrong Answer':
        return 'error';
      case 'Time Limit Exceeded':
        return 'warning';
      case 'Runtime Error':
        return 'error';
      default:
        return 'secondary';
    }
  };

  const formatDateTime = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  const formatDuration = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  const handleRegister = () => {
    setContest(prev => ({ ...prev, isRegistered: true }));
  };

  const handleStartContest = () => {
    setContest(prev => ({ ...prev, isStarted: true, status: 'ongoing' }));
  };

  const handleViewProblem = (problemId) => {
    // Navigate to problem detail page
    console.log(`Viewing problem ${problemId}`);
  };

  const handleSubmitSolution = (problemId) => {
    // Navigate to submission page
    console.log(`Submitting solution for problem ${problemId}`);
  };

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Contest Information */}
      <Card>
        <Card.Content className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Contest Details</h3>
              <div className="space-y-3">
                <div className="flex items-center">
                  <Calendar className="h-5 w-5 text-gray-400 mr-3" />
                  <span className="text-gray-600 dark:text-gray-400">
                    {formatDateTime(contest.startTime)} - {formatDateTime(contest.endTime)}
                  </span>
                </div>
                <div className="flex items-center">
                  <Clock className="h-5 w-5 text-gray-400 mr-3" />
                  <span className="text-gray-600 dark:text-gray-400">
                    Duration: {formatDuration(contest.duration)}
                  </span>
                </div>
                <div className="flex items-center">
                  <Users className="h-5 w-5 text-gray-400 mr-3" />
                  <span className="text-gray-600 dark:text-gray-400">
                    {contest.participants} / {contest.maxParticipants} participants
                  </span>
                </div>
                <div className="flex items-center">
                  <Target className="h-5 w-5 text-gray-400 mr-3" />
                  <span className="text-gray-600 dark:text-gray-400">
                    {contest.problems} problems
                  </span>
                </div>
                <div className="flex items-center">
                  <Trophy className="h-5 w-5 text-gray-400 mr-3" />
                  <span className="text-gray-600 dark:text-gray-400">
                    Difficulty: <Badge variant={getDifficultyColor(contest.difficulty)} size="sm">
                      {contest.difficulty}
                    </Badge>
                  </span>
                </div>
              </div>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Prizes</h3>
              <div className="space-y-2">
                {contest.prizes.map((prize, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-700 rounded">
                    <span className="text-sm text-gray-600 dark:text-gray-400">{prize.description}</span>
                    <span className="font-semibold text-primary-600">{prize.amount}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Card.Content>
      </Card>

      {/* Contest Rules */}
      <Card>
        <Card.Header>
          <Card.Title>Contest Rules</Card.Title>
        </Card.Header>
        <Card.Content>
          <ul className="space-y-2">
            {contest.rules.map((rule, index) => (
              <li key={index} className="flex items-start">
                <div className="w-2 h-2 bg-primary-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                <span className="text-gray-600 dark:text-gray-400">{rule}</span>
              </li>
            ))}
          </ul>
        </Card.Content>
      </Card>

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-4">
        {!contest.isRegistered && (
          <Button variant="primary" onClick={handleRegister} className="flex items-center">
            <Users className="h-4 w-4 mr-2" />
            Register for Contest
          </Button>
        )}
        
        {contest.isRegistered && !contest.isStarted && contest.status === 'upcoming' && (
          <Button variant="success" onClick={handleStartContest} className="flex items-center">
            <Play className="h-4 w-4 mr-2" />
            Start Contest
          </Button>
        )}
        
        {contest.isStarted && (
          <Button variant="outline" className="flex items-center">
            <Download className="h-4 w-4 mr-2" />
            Download Problems
          </Button>
        )}
        
        <Button variant="outline" className="flex items-center">
          <Settings className="h-4 w-4 mr-2" />
          Contest Settings
        </Button>
      </div>
    </div>
  );

  const renderProblems = () => (
    <div className="space-y-6">
      <Card>
        <Card.Header>
          <Card.Title>Contest Problems</Card.Title>
        </Card.Header>
        <Card.Content>
          <div className="space-y-4">
            {problems.map((problem) => (
              <div key={problem.id} className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-600 rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className="w-8 h-8 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center text-sm font-medium">
                    {String.fromCharCode(64 + problem.id)}
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900 dark:text-white">{problem.title}</h4>
                    <div className="flex items-center space-x-2 mt-1">
                      <Badge variant={getDifficultyColor(problem.difficulty)} size="sm">
                        {problem.difficulty}
                      </Badge>
                      <span className="text-sm text-gray-500">{problem.points} points</span>
                      <span className="text-sm text-gray-500">{problem.solvedBy} solved</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Badge variant={getProblemStatusColor(problem.status)} size="sm">
                    {problem.status}
                  </Badge>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => handleViewProblem(problem.id)}
                  >
                    <Eye className="h-4 w-4 mr-1" />
                    View
                  </Button>
                  <Button 
                    variant="primary" 
                    size="sm"
                    onClick={() => handleSubmitSolution(problem.id)}
                  >
                    <Upload className="h-4 w-4 mr-1" />
                    Submit
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card.Content>
      </Card>
    </div>
  );

  const renderLeaderboard = () => (
    <div className="space-y-6">
      <Card>
        <Card.Header>
          <Card.Title>Leaderboard</Card.Title>
        </Card.Header>
        <Card.Content>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-600">
                  <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Rank</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Username</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Score</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Solved</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Penalty</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Last Submission</th>
                </tr>
              </thead>
              <tbody>
                {leaderboard.map((entry) => (
                  <tr key={entry.rank} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700">
                    <td className="py-3 px-4">
                      <div className="flex items-center">
                        {entry.rank <= 3 ? (
                          <Trophy className={`h-5 w-5 mr-2 ${
                            entry.rank === 1 ? 'text-yellow-500' : 
                            entry.rank === 2 ? 'text-gray-400' : 'text-orange-500'
                          }`} />
                        ) : null}
                        <span className="font-medium">{entry.rank}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-medium text-gray-900 dark:text-white">{entry.username}</td>
                    <td className="py-3 px-4 font-bold text-primary-600">{entry.score}</td>
                    <td className="py-3 px-4">{entry.problemsSolved}</td>
                    <td className="py-3 px-4">{entry.penalty}</td>
                    <td className="py-3 px-4 text-sm text-gray-500">{entry.lastSubmission}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card.Content>
      </Card>
    </div>
  );

  const renderSubmissions = () => (
    <div className="space-y-6">
      <Card>
        <Card.Header>
          <Card.Title>My Submissions</Card.Title>
        </Card.Header>
        <Card.Content>
          <div className="space-y-4">
            {mySubmissions.map((submission) => (
              <div key={submission.id} className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-600 rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className={`p-2 rounded-full ${
                    submission.status === 'Accepted' ? 'bg-green-100 text-green-600' :
                    submission.status === 'Wrong Answer' ? 'bg-red-100 text-red-600' :
                    'bg-yellow-100 text-yellow-600'
                  }`}>
                    {submission.status === 'Accepted' ? (
                      <CheckCircle className="h-4 w-4" />
                    ) : (
                      <XCircle className="h-4 w-4" />
                    )}
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900 dark:text-white">{submission.problem}</h4>
                    <div className="flex items-center space-x-2 mt-1">
                      <span className="text-sm text-gray-500">{submission.language}</span>
                      <span className="text-sm text-gray-500">{submission.time}</span>
                      <span className="text-sm text-gray-500">{submission.memory}</span>
                    </div>
                  </div>
                </div>
                
                <div className="text-right">
                  <div className="text-lg font-bold text-primary-600">{submission.score}</div>
                  <div className="text-sm text-gray-500">{submission.submittedAt}</div>
                </div>
              </div>
            ))}
          </div>
        </Card.Content>
      </Card>
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return renderOverview();
      case 'problems':
        return renderProblems();
      case 'leaderboard':
        return renderLeaderboard();
      case 'submissions':
        return renderSubmissions();
      default:
        return renderOverview();
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Contest Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              {contest.title}
            </h1>
            <p className="text-gray-600 dark:text-gray-400 max-w-3xl">
              {contest.description}
            </p>
          </div>
          <div className="text-right">
            <Badge variant={getStatusColor(contest.status)} size="lg">
              {contest.status.toUpperCase()}
            </Badge>
            {contest.isRegistered && (
              <div className="mt-2 text-sm text-green-600">✓ Registered</div>
            )}
          </div>
        </div>
        
        {/* Progress Bar */}
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mb-4">
          <div 
            className="bg-primary-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${(contest.participants / contest.maxParticipants) * 100}%` }}
          ></div>
        </div>
        <div className="text-sm text-gray-600 dark:text-gray-400">
          {contest.participants} of {contest.maxParticipants} participants registered
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700 mb-8">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                }`}
              >
                <Icon className="h-4 w-4 mr-2" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Content */}
      {renderContent()}
    </div>
  );
};

export default ContestDetail;
