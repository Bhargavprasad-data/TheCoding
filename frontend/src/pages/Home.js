import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { 
  Code, 
  Trophy, 
  Award, 
  Users, 
  TrendingUp, 
  Zap,
  ArrowRight,
  CheckCircle
} from 'lucide-react';
import Layout from '../components/Layout/Layout';
import Button from '../components/UI/Button';
import Card from '../components/UI/Card';
import Badge from '../components/UI/Badge';

const Home = () => {
  const { isAuthenticated } = useSelector((state) => state.auth);

  const features = [
    {
      icon: Code,
      title: 'Practice Problems',
      description: 'Access a vast collection of coding problems from easy to hard difficulty levels.',
      color: 'primary'
    },
    {
      icon: Trophy,
      title: 'Compete in Contests',
      description: 'Participate in timed coding contests and climb the leaderboards.',
      color: 'warning'
    },
    {
      icon: Award,
      title: 'Earn Certificates',
      description: 'Complete modules and earn professional certificates with digital signatures.',
      color: 'success'
    },
    {
      icon: Users,
      title: 'Community',
      description: 'Connect with fellow developers and share your solutions.',
      color: 'secondary'
    },
    {
      icon: TrendingUp,
      title: 'Track Progress',
      description: 'Monitor your learning progress with detailed analytics and insights.',
      color: 'info'
    },
    {
      icon: Zap,
      title: 'Real-time Execution',
      description: 'Run your code instantly with our powerful online compiler.',
      color: 'error'
    }
  ];

  const stats = [
    { label: 'Problems', value: '1000+' },
    { label: 'Users', value: '50K+' },
    { label: 'Contests', value: '100+' },
    { label: 'Languages', value: '10+' }
  ];

  // Raw list (may include duplicates or variant casing)
  const rawLanguages = [
    'C', 'C++', 'Java', 'Python', 'JavaScript',
    'TypeScript', 'Go', 'Rust', 'Swift', 'Kotlin',
    'C#', 'PHP', 'Ruby', 'OCaml', 'VB.NET', 'Perl', 'Prolog',
    'Pascal', 'COBOL', 'HTML', 'CSS'
  ];

  // Normalize names and remove duplicates for stable React keys
  const normalizeLanguageName = (name) => {
    const n = String(name).trim();
    if (n.toLowerCase() === 'javascript') return 'JavaScript';
    if (n.toLowerCase() === 'typescript') return 'TypeScript';
    if (n.toLowerCase() === 'vb' || n.toLowerCase() === 'vb.net') return 'VB.NET';
    return n;
  };

  const supportedLanguages = Array.from(
    new Set(rawLanguages.map(normalizeLanguageName))
  );

  return (
    <Layout>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary-600 via-primary-700 to-primary-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Master Coding Skills
              <span className="block text-primary-200">Like Never Before</span>
            </h1>
            <p className="text-xl md:text-2xl text-primary-100 mb-8 max-w-3xl mx-auto">
              Practice problems, compete in contests, and earn certificates. 
              Join thousands of developers improving their coding skills.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {isAuthenticated ? (
                <Link to="/problems">
                  <Button size="lg" variant="secondary">
                    Start Practicing
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
              ) : (
                <>
                  <Link to="/register">
                    <Button size="lg" variant="secondary">
                      Get Started Free
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </Button>
                  </Link>
                  <Link to="/login">
                    <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-primary-600">
                      Sign In
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white dark:bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-primary-600 mb-2">
                  {stat.value}
                </div>
                <div className="text-gray-600 dark:text-gray-400">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      {/* <section className="py-20 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Everything You Need to Excel
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Our comprehensive platform provides all the tools and resources 
              you need to become a better programmer.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <Card key={feature.title} className="text-center hover:shadow-lg transition-shadow">
                  <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full bg-${feature.color}-100 text-${feature.color}-600 mb-6`}>
                    <Icon className="h-8 w-8" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    {feature.description}
                  </p>
                </Card>
              );
            })}
          </div>
        </div>
      </section> */}

      {/* Supported Languages */}
      <section className="py-20 bg-white dark:bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Support for Multiple Languages
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-400">
              Write code in your preferred programming language
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {supportedLanguages.map((language) => (
              <div
                key={language}
                className="bg-gray-100 dark:bg-gray-700 rounded-lg p-4 text-center hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
              >
                <span className="font-medium text-gray-900 dark:text-white">
                  {language}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Ready to Start Your Coding Journey?
          </h2>
          <p className="text-xl text-primary-100 mb-8 max-w-2xl mx-auto">
            Join thousands of developers who are already improving their skills 
            and advancing their careers with our platform.
          </p>
          {!isAuthenticated && (
            <Link to="/register">
              <Button size="lg" variant="secondary">
                Create Free Account
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          )}
        </div>
      </section>
    </Layout>
  );
};

export default Home;
