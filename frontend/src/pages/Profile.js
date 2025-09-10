import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { 
  User, 
  Mail, 
  Calendar, 
  MapPin, 
  Globe, 
  Edit, 
  Save, 
  X,
  Trophy,
  Award,
  Target,
  TrendingUp,
  Code,
  Clock,
  Star,
  Settings,
  Bell,
  Shield,
  Palette
} from 'lucide-react';
import Card from '../components/UI/Card';
import Button from '../components/UI/Button';
import Badge from '../components/UI/Badge';
import api from '../services/api';

const Profile = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [profileData, setProfileData] = useState({
    name: '',
    email: '',
    bio: '',
    location: '',
    website: '',
    joinDate: '',
    role: '',
    isEmailVerified: false,
    isActive: true
  });

  const [editData, setEditData] = useState({ ...profileData });

  const [stats, setStats] = useState({
    problemsSolved: 0,
    totalSubmissions: 0,
    acceptanceRate: 0,
    currentStreak: 0,
    longestStreak: 0,
    rank: 0,
    points: 0,
    contestsParticipated: 0,
    contestsWon: 0,
    certificatesEarned: 0
  });

  // Simple placeholder for achievements until backend provides
  const mockAchievements = [
    {
      id: 1,
      title: 'Problem Solver',
      description: 'Solved 50+ problems',
      icon: Code,
      earned: true,
      progress: 100,
      date: '2024-01-15'
    },
    {
      id: 2,
      title: 'Streak Master',
      description: 'Maintained 20+ day streak',
      icon: TrendingUp,
      earned: true,
      progress: 100,
      date: '2024-01-10'
    },
    {
      id: 3,
      title: 'Contest Champion',
      description: 'Won 3 contests',
      icon: Trophy,
      earned: false,
      progress: 67,
      date: null
    },
    {
      id: 4,
      title: 'Algorithm Expert',
      description: 'Solved 20+ hard problems',
      icon: Target,
      earned: false,
      progress: 45,
      date: null
    }
  ];

  const [recentActivity, setRecentActivity] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        // Profile
        const prof = await api.get('/users/profile');
        const pdata = prof.data?.data || prof.data || {};
        setProfileData({
          name: pdata.name || '',
          email: pdata.email || '',
          bio: pdata.bio || '',
          location: pdata.location || '',
          website: pdata.website || '',
          joinDate: pdata.createdAt || pdata.joinDate || new Date().toISOString(),
          role: pdata.role || '',
          isEmailVerified: !!pdata.isEmailVerified,
          isActive: pdata.isActive !== false
        });
        setEditData((prev) => ({ ...prev, name: pdata.name || '', bio: pdata.bio || '', location: pdata.location || '', website: pdata.website || '' }));

        // Stats
        const sres = await api.get('/users/stats');
        const sdata = sres.data?.data || sres.data || {};
        setStats({
          problemsSolved: (sdata.solvedByDifficulty?.easy || 0) + (sdata.solvedByDifficulty?.medium || 0) + (sdata.solvedByDifficulty?.hard || 0),
          totalSubmissions: sdata.totalSubmissions || 0,
          acceptanceRate: Math.round(sdata.acceptanceRate || 0),
          currentStreak: 0,
          longestStreak: 0,
          rank: 0,
          points: 0,
          contestsParticipated: 0,
          contestsWon: 0,
          certificatesEarned: (pdata.certificates?.length) || 0
        });

        // Recent submissions as activity
        const subs = await api.get('/users/submissions');
        const subList = subs.data?.data || subs.data || [];
        setRecentActivity((Array.isArray(subList) ? subList : []).slice(0, 5).map((s) => ({
          id: s._id,
          type: 'submission',
          title: `Submitted "${s.problem?.title || 'Problem'}"`,
          description: s.status,
          timestamp: new Date(s.createdAt).toLocaleString(),
          status: s.status === 'Accepted' ? 'success' : 'warning'
        })));
      } catch (e) {
        // ignore and keep defaults
      }
    };
    load();
  }, []);

  const tabs = [
    { id: 'overview', label: 'Overview', icon: User },
    { id: 'achievements', label: 'Achievements', icon: Award },
    { id: 'activity', label: 'Activity', icon: Clock },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  const handleEdit = () => {
    setEditData({ ...profileData });
    setIsEditing(true);
  };

  const handleSave = () => {
    setProfileData({ ...editData });
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditData({ ...profileData });
    setIsEditing(false);
  };

  const handleInputChange = (field, value) => {
    setEditData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'success':
        return 'success';
      case 'info':
        return 'primary';
      case 'warning':
        return 'warning';
      case 'error':
        return 'error';
      default:
        return 'secondary';
    }
  };

  const getActivityIcon = (type) => {
    switch (type) {
      case 'submission':
        return Code;
      case 'contest':
        return Trophy;
      case 'achievement':
        return Award;
      default:
        return Clock;
    }
  };

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Profile Header */}
      <Card>
        <Card.Content className="p-6">
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-center space-x-6">
              <div className="w-24 h-24 bg-gradient-to-r from-primary-500 to-primary-600 rounded-full flex items-center justify-center text-white text-3xl font-bold">
                {profileData.name.charAt(0)}
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                  {profileData.name}
                </h2>
                <div className="flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-400">
                  <div className="flex items-center">
                    <Mail className="h-4 w-4 mr-1" />
                    {profileData.email}
                  </div>
                  <div className="flex items-center">
                    <Calendar className="h-4 w-4 mr-1" />
                    Joined {new Date(profileData.joinDate).toLocaleDateString()}
                  </div>
                  <div className="flex items-center">
                    <MapPin className="h-4 w-4 mr-1" />
                    {profileData.location}
                  </div>
                </div>
                {profileData.website && (
                  <div className="flex items-center mt-2">
                    <Globe className="h-4 w-4 mr-1 text-gray-400" />
                    <a 
                      href={profileData.website} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-primary-600 hover:text-primary-500"
                    >
                      {profileData.website}
                    </a>
                  </div>
                )}
              </div>
            </div>
            <Button 
              variant="outline" 
              onClick={handleEdit}
              className="flex items-center"
            >
              <Edit className="h-4 w-4 mr-2" />
              Edit Profile
            </Button>
          </div>

          {/* Bio */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Bio</h3>
            <p className="text-gray-600 dark:text-gray-400">{profileData.bio}</p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <div className="text-2xl font-bold text-primary-600">{stats.problemsSolved}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Problems Solved</div>
            </div>
            <div className="text-center p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <div className="text-2xl font-bold text-green-600">{stats.acceptanceRate}%</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Acceptance Rate</div>
            </div>
            <div className="text-center p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <div className="text-2xl font-bold text-orange-600">{stats.currentStreak}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Day Streak</div>
            </div>
            <div className="text-center p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">{stats.points}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Total Points</div>
            </div>
          </div>
        </Card.Content>
      </Card>

      {/* Recent Activity */}
      <Card>
        <Card.Header>
          <Card.Title>Recent Activity</Card.Title>
        </Card.Header>
        <Card.Content>
          <div className="space-y-4">
            {recentActivity.map((activity) => {
              const Icon = getActivityIcon(activity.type);
              return (
                <div key={activity.id} className="flex items-center space-x-4 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <div className={`p-2 rounded-full bg-${getStatusColor(activity.status)}-100 text-${getStatusColor(activity.status)}-600`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900 dark:text-white">{activity.title}</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{activity.description}</p>
                  </div>
                  <span className="text-sm text-gray-500">{activity.timestamp}</span>
                </div>
              );
            })}
          </div>
        </Card.Content>
      </Card>
    </div>
  );

  const renderAchievements = () => (
    <div className="space-y-6">
      <Card>
        <Card.Header>
          <Card.Title>Achievements & Badges</Card.Title>
        </Card.Header>
        <Card.Content>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {mockAchievements.map((achievement) => {
              const Icon = achievement.icon;
              return (
                <div key={achievement.id} className="p-6 border border-gray-200 dark:border-gray-600 rounded-lg">
                  <div className="flex items-center space-x-4 mb-4">
                    <div className={`p-3 rounded-full ${achievement.earned ? 'bg-primary-100 text-primary-600' : 'bg-gray-100 text-gray-400'}`}>
                      <Icon className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white">{achievement.title}</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{achievement.description}</p>
                    </div>
                  </div>
                  
                  <div className="mb-3">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600 dark:text-gray-400">Progress</span>
                      <span className="text-gray-900 dark:text-white">{achievement.progress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${achievement.earned ? 'bg-primary-600' : 'bg-gray-400'}`}
                        style={{ width: `${achievement.progress}%` }}
                      ></div>
                    </div>
                  </div>
                  
                  {achievement.earned && (
                    <div className="flex items-center text-sm text-green-600">
                      <Star className="h-4 w-4 mr-1" />
                      Earned on {new Date(achievement.date).toLocaleDateString()}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Card.Content>
      </Card>
    </div>
  );

  const renderActivity = () => (
    <div className="space-y-6">
      <Card>
        <Card.Header>
          <Card.Title>Detailed Activity Log</Card.Title>
        </Card.Header>
        <Card.Content>
          <div className="space-y-4">
            {recentActivity.map((activity, index) => {
              const Icon = getActivityIcon(activity.type);
              return (
                <div key={activity.id} className="flex items-center space-x-4 p-4 border border-gray-200 dark:border-gray-600 rounded-lg">
                  <div className={`p-2 rounded-full bg-${getStatusColor(activity.status)}-100 text-${getStatusColor(activity.status)}-600`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900 dark:text-white">{activity.title}</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{activity.description}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-sm text-gray-500">{activity.timestamp}</span>
                    <Badge variant={getStatusColor(activity.status)} size="sm" className="ml-2">
                      {activity.type}
                    </Badge>
                  </div>
                </div>
              );
            })}
          </div>
        </Card.Content>
      </Card>
    </div>
  );

  const renderSettings = () => (
    <div className="space-y-6">
      <Card>
        <Card.Header>
          <Card.Title>Account Settings</Card.Title>
        </Card.Header>
        <Card.Content className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-2">Email Notifications</label>
              <div className="space-y-2">
                <label className="flex items-center">
                  <input type="checkbox" defaultChecked className="mr-2" />
                  Contest reminders
                </label>
                <label className="flex items-center">
                  <input type="checkbox" defaultChecked className="mr-2" />
                  Achievement notifications
                </label>
                <label className="flex items-center">
                  <input type="checkbox" defaultChecked className="mr-2" />
                  Weekly progress reports
                </label>
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2">Privacy Settings</label>
              <div className="space-y-2">
                <label className="flex items-center">
                  <input type="checkbox" defaultChecked className="mr-2" />
                  Show profile to other users
                </label>
                <label className="flex items-center">
                  <input type="checkbox" defaultChecked className="mr-2" />
                  Show activity on leaderboard
                </label>
                <label className="flex items-center">
                  <input type="checkbox" className="mr-2" />
                  Allow friend requests
                </label>
              </div>
            </div>
          </div>
          
          <div className="pt-4 border-t border-gray-200 dark:border-gray-600">
            <Button variant="primary">Save Settings</Button>
          </div>
        </Card.Content>
      </Card>
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return renderOverview();
      case 'achievements':
        return renderAchievements();
      case 'activity':
        return renderActivity();
      case 'settings':
        return renderSettings();
      default:
        return renderOverview();
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Profile Edit Modal */}
      {isEditing && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Edit Profile</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Name</label>
                <input
                  type="text"
                  value={editData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">Bio</label>
                <textarea
                  value={editData.bio}
                  onChange={(e) => handleInputChange('bio', e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">Location</label>
                <input
                  type="text"
                  value={editData.location}
                  onChange={(e) => handleInputChange('location', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">Website</label>
                <input
                  type="url"
                  value={editData.website}
                  onChange={(e) => handleInputChange('website', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                />
              </div>
            </div>
            
            <div className="flex justify-end space-x-2 mt-6">
              <Button variant="outline" onClick={handleCancel}>
                <X className="h-4 w-4 mr-2" />
                Cancel
              </Button>
              <Button variant="primary" onClick={handleSave}>
                <Save className="h-4 w-4 mr-2" />
                Save
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Profile Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Profile
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Manage your profile, view achievements, and customize settings.
        </p>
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

export default Profile;
