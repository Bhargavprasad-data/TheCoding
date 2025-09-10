import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { 
  Code, 
  Trophy, 
  Award, 
  TrendingUp, 
  Clock, 
  CheckCircle,
  AlertCircle,
  Calendar,
  BarChart3,
  Target,
  Zap
} from 'lucide-react';

import Card from '../../components/UI/Card';
import Badge from '../../components/UI/Badge';
import Button from '../../components/UI/Button';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import { fetchUserStats } from '../../slices/authSlice';
import { fetchRecentSubmissions } from '../../slices/submissionSlice';
import { fetchUpcomingContests } from '../../slices/contestSlice';

const Dashboard = () => {
  const dispatch = useDispatch();
  const { user, stats, loading } = useSelector((state) => state.auth);
  const { recentSubmissions } = useSelector((state) => state.submissions);
  const { upcomingContests } = useSelector((state) => state.contests);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        await Promise.all([
          dispatch(fetchUserStats()).unwrap(),
          dispatch(fetchRecentSubmissions()).unwrap(),
          dispatch(fetchUpcomingContests()).unwrap(),
        ]);
      } catch (error) {
        console.error('Error loading dashboard data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadDashboardData();
  }, [dispatch]);

  const statsCards = [
    {
      title: 'Problems Solved',
      value: stats?.problemsSolved || 0,
      icon: CheckCircle,
      color: 'success',
      change: '+12%',
      changeType: 'positive'
    },
    {
      title: 'Contests Participated',
      value: stats?.contestsParticipated || 0,
      icon: Trophy,
      color: 'warning',
      change: '+5%',
      changeType: 'positive'
    },
    {
      title: 'Certificates Earned',
      value: stats?.certificatesEarned || 0,
      icon: Award,
      color: 'primary',
      change: '+2',
      changeType: 'positive'
    },
    {
      title: 'Current Streak',
      value: stats?.currentStreak || 0,
      icon: Zap,
      color: 'error',
      change: 'days',
      changeType: 'neutral'
    }
  ];

  const quickActions = [
    {
      title: 'Practice Problems',
      description: 'Solve coding problems',
      icon: Code,
      href: '/problems',
      color: 'primary'
    },
    {
      title: 'Join Contest',
      description: 'Participate in contests',
      icon: Trophy,
      href: '/contests',
      color: 'warning'
    },
    {
      title: 'View Certificates',
      description: 'Check your achievements',
      icon: Award,
      href: '/certificates',
      color: 'success'
    },
    {
      title: 'View Progress',
      description: 'Track your learning',
      icon: BarChart3,
      href: '/progress',
      color: 'info'
    }
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size="lg" text="Loading dashboard..." />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Welcome Section */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Welcome back, {user?.name}! 👋
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Here's what's happening with your coding journey today.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statsCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title} className="hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    {stat.title}
                  </p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {stat.value}
                  </p>
                  <div className="flex items-center mt-1">
                    <span className={`text-sm ${
                      stat.changeType === 'positive' ? 'text-green-600' : 
                      stat.changeType === 'negative' ? 'text-red-600' : 'text-gray-500'
                    }`}>
                      {stat.change}
                    </span>
                  </div>
                </div>
                <div className={`p-3 rounded-full bg-${stat.color}-100 text-${stat.color}-600`}>
                  <Icon className="h-6 w-6" />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Quick Actions */}
        <div className="lg:col-span-1">
          <Card>
            <Card.Header>
              <Card.Title>Quick Actions</Card.Title>
            </Card.Header>
            <Card.Content>
              <div className="space-y-3">
                {quickActions.map((action) => {
                  const Icon = action.icon;
                  return (
                    <a
                      key={action.title}
                      href={action.href}
                      className="flex items-center p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                    >
                      <div className={`p-2 rounded-full bg-${action.color}-100 text-${action.color}-600 mr-3`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-900 dark:text-white">
                          {action.title}
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {action.description}
                        </p>
                      </div>
                    </a>
                  );
                })}
              </div>
            </Card.Content>
          </Card>
        </div>

        {/* Recent Activity */}
        <div className="lg:col-span-2">
          <Card>
            <Card.Header>
              <Card.Title>Recent Activity</Card.Title>
            </Card.Header>
            <Card.Content>
              {recentSubmissions?.length > 0 ? (
                <div className="space-y-4">
                  {recentSubmissions.slice(0, 5).map((submission) => (
                    <div key={submission._id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                      <div className="flex items-center">
                        <div className={`p-2 rounded-full mr-3 ${
                          submission.status === 'Accepted' 
                            ? 'bg-success-100 text-success-600' 
                            : 'bg-error-100 text-error-600'
                        }`}>
                          {submission.status === 'Accepted' ? (
                            <CheckCircle className="h-4 w-4" />
                          ) : (
                            <AlertCircle className="h-4 w-4" />
                          )}
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900 dark:text-white">
                            {submission.problem?.title}
                          </h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {submission.language} • {submission.status}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {new Date(submission.submittedAt).toLocaleDateString()}
                        </p>
                        <p className="text-xs text-gray-500">
                          {submission.runtime}ms
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Code className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 dark:text-gray-400">
                    No recent submissions. Start solving problems!
                  </p>
                </div>
              )}
            </Card.Content>
          </Card>
        </div>
      </div>

      {/* Upcoming Contests */}
      {upcomingContests?.length > 0 && (
        <div className="mt-8">
          <Card>
            <Card.Header>
              <Card.Title>Upcoming Contests</Card.Title>
            </Card.Header>
            <Card.Content>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {upcomingContests.slice(0, 3).map((contest) => (
                  <div key={contest._id} className="p-4 border border-gray-200 dark:border-gray-600 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-medium text-gray-900 dark:text-white">
                        {contest.title}
                      </h3>
                      <Badge variant="warning" size="sm">
                        Upcoming
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                      {contest.description}
                    </p>
                    <div className="flex items-center text-sm text-gray-500 mb-3">
                      <Calendar className="h-4 w-4 mr-1" />
                      {new Date(contest.startTime).toLocaleDateString()}
                    </div>
                    <Button size="sm" variant="outline" fullWidth>
                      Register
                    </Button>
                  </div>
                ))}
              </div>
            </Card.Content>
          </Card>
        </div>
      )}

      {/* Progress Overview */}
      <div className="mt-8">
        <Card>
          <Card.Header>
            <Card.Title>Progress Overview</Card.Title>
          </Card.Header>
          <Card.Content>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary-600 mb-2">
                  {stats?.easySolved || 0}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Easy Problems</div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mt-2">
                  <div 
                    className="bg-success-600 h-2 rounded-full" 
                    style={{ width: `${((stats?.easySolved || 0) / (stats?.easyTotal || 1)) * 100}%` }}
                  ></div>
                </div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-warning-600 mb-2">
                  {stats?.mediumSolved || 0}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Medium Problems</div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mt-2">
                  <div 
                    className="bg-warning-600 h-2 rounded-full" 
                    style={{ width: `${((stats?.mediumSolved || 0) / (stats?.mediumTotal || 1)) * 100}%` }}
                  ></div>
                </div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-error-600 mb-2">
                  {stats?.hardSolved || 0}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Hard Problems</div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mt-2">
                  <div 
                    className="bg-error-600 h-2 rounded-full" 
                    style={{ width: `${((stats?.hardSolved || 0) / (stats?.hardTotal || 1)) * 100}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </Card.Content>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
