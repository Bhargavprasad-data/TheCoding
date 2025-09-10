import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Home, 
  Search, 
  ArrowLeft, 
  Code, 
  Trophy, 
  Award, 
  Users,
  HelpCircle,
  ExternalLink
} from 'lucide-react';
import Button from '../components/UI/Button';
import Card from '../components/UI/Card';

const NotFound = () => {
  const quickLinks = [
    {
      title: 'Problems',
      description: 'Browse coding problems',
      icon: Code,
      path: '/problems',
      color: 'text-blue-600'
    },
    {
      title: 'Contests',
      description: 'Join coding contests',
      icon: Trophy,
      path: '/contests',
      color: 'text-yellow-600'
    },
    {
      title: 'Leaderboard',
      description: 'View rankings',
      icon: Users,
      path: '/leaderboard',
      color: 'text-green-600'
    },
    {
      title: 'Help Center',
      description: 'Get support',
      icon: HelpCircle,
      path: '/help',
      color: 'text-purple-600'
    }
  ];

  const popularProblems = [
    { title: 'Two Sum', difficulty: 'easy', path: '/problems/two-sum' },
    { title: 'Add Two Numbers', difficulty: 'medium', path: '/problems/add-two-numbers' },
    { title: 'Longest Substring Without Repeating Characters', difficulty: 'medium', path: '/problems/longest-substring' },
    { title: 'Median of Two Sorted Arrays', difficulty: 'hard', path: '/problems/median-of-two-sorted-arrays' }
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center px-4">
      <div className="max-w-4xl w-full">
        {/* 404 Header */}
        <div className="text-center mb-12">
          <div className="mb-8">
            <h1 className="text-9xl font-bold text-gray-200 dark:text-gray-700 mb-4">404</h1>
            <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Page Not Found
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Oops! The page you're looking for doesn't exist. It might have been moved, deleted, or you entered the wrong URL.
            </p>
          </div>
          
          <div className="flex flex-wrap gap-4 justify-center">
            <Button variant="primary" as={Link} to="/" className="flex items-center">
              <Home className="h-4 w-4 mr-2" />
              Go Home
            </Button>
            <Button variant="outline" onClick={() => window.history.back()} className="flex items-center">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Go Back
            </Button>
          </div>
        </div>

        {/* Quick Links */}
        <Card className="mb-8">
          <Card.Header>
            <Card.Title>Quick Navigation</Card.Title>
          </Card.Header>
          <Card.Content>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {quickLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.title}
                    to={link.path}
                    className="group p-4 border border-gray-200 dark:border-gray-600 rounded-lg hover:border-primary-300 dark:hover:border-primary-600 hover:shadow-md transition-all duration-200"
                  >
                    <div className="text-center">
                      <div className={`p-3 rounded-full bg-gray-100 dark:bg-gray-700 mx-auto mb-3 group-hover:bg-primary-100 dark:group-hover:bg-primary-900/20 transition-colors duration-200`}>
                        <Icon className={`h-6 w-6 ${link.color} mx-auto`} />
                      </div>
                      <h3 className="font-semibold text-gray-900 dark:text-white mb-1 group-hover:text-primary-600 transition-colors duration-200">
                        {link.title}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {link.description}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </Card.Content>
        </Card>

        {/* Popular Problems */}
        <Card className="mb-8">
          <Card.Header>
            <Card.Title>Popular Problems</Card.Title>
          </Card.Header>
          <Card.Content>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {popularProblems.map((problem) => (
                <Link
                  key={problem.title}
                  to={problem.path}
                  className="flex items-center justify-between p-3 border border-gray-200 dark:border-gray-600 rounded-lg hover:border-primary-300 dark:hover:border-primary-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-200"
                >
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900 dark:text-white hover:text-primary-600 transition-colors duration-200">
                      {problem.title}
                    </h4>
                    <div className="flex items-center space-x-2 mt-1">
                      <span className={`inline-block w-2 h-2 rounded-full ${
                        problem.difficulty === 'easy' ? 'bg-green-500' :
                        problem.difficulty === 'medium' ? 'bg-yellow-500' :
                        'bg-red-500'
                      }`}></span>
                      <span className="text-sm text-gray-500 capitalize">{problem.difficulty}</span>
                    </div>
                  </div>
                  <ExternalLink className="h-4 w-4 text-gray-400 group-hover:text-primary-600 transition-colors duration-200" />
                </Link>
              ))}
            </div>
          </Card.Content>
        </Card>

        {/* Search Section */}
        <Card>
          <Card.Header>
            <Card.Title>Can't Find What You're Looking For?</Card.Title>
          </Card.Header>
          <Card.Content>
            <div className="text-center">
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Try searching for problems, contests, or users using our search functionality.
              </p>
              <div className="flex max-w-md mx-auto">
                <input
                  type="text"
                  placeholder="Search problems, contests, users..."
                  className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-l-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                />
                <Button variant="primary" className="rounded-l-none">
                  <Search className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </Card.Content>
        </Card>

        {/* Help Section */}
        <div className="text-center mt-8">
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Still having trouble? We're here to help!
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Button variant="outline" as={Link} to="/help" className="flex items-center">
              <HelpCircle className="h-4 w-4 mr-2" />
              Help Center
            </Button>
            <Button variant="outline" as={Link} to="/contact" className="flex items-center">
              <Users className="h-4 w-4 mr-2" />
              Contact Support
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
