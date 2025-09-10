import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { 
  Users, 
  Code, 
  Trophy, 
  Award, 
  BarChart3, 
  Settings,
  Plus,
  Edit,
  Trash2,
  Eye,
  Search,
  X,
  Save,
  FileText
} from 'lucide-react';
import Card from '../components/UI/Card';
import Button from '../components/UI/Button';
import Badge from '../components/UI/Badge';
import toast from 'react-hot-toast';
import { createNewProblem, fetchProblems } from '../slices/problemSlice';
import api from '../services/api';

const Admin = () => {
  const dispatch = useDispatch();
  const { problems, loading } = useSelector((state) => state.problems);
  
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showAddProblemModal, setShowAddProblemModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [systemStats, setSystemStats] = useState(null);
  const [signatureFile, setSignatureFile] = useState(null);
  const [uploadingSig, setUploadingSig] = useState(false);
  const [backingUp, setBackingUp] = useState(false);
  
  const [newProblem, setNewProblem] = useState({
    title: '',
    slug: '',
    description: '',
    difficulty: 'easy',
    category: 'dsa',
    tags: '',
    timeLimit: 1000,
    memoryLimit: 256,
    sampleTestCases: [{ input: '', output: '', isHidden: false }],
    codeTemplates: {
      javascript: '',
      python: '',
      java: '',
      cpp: ''
    },
    solution: ''
  });

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'problems', label: 'Problems', icon: Code },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  const difficulties = ['easy', 'medium', 'hard'];
  const categories = ['dsa', 'algorithms', 'data-structures', 'dynamic-programming', 'graph', 'string', 'math'];

  const [liveStats, setLiveStats] = useState({
    totalUsers: 0,
    totalProblems: 0,
    totalContests: 0,
    totalSubmissions: 0
  });

  useEffect(() => {
    // Load data when component mounts
    loadProblems();
    loadAdminStats();
  }, []);

  useEffect(() => {
    if (activeTab === 'users' && users.length === 0) {
      loadUsers();
    } else if (activeTab === 'settings' && !systemStats) {
      loadSystemStats();
    }
  }, [activeTab]);

  const loadAdminStats = async () => {
    try {
      const res = await api.get('/admin/dashboard');
      const data = res.data?.data || res.data;
      if (data) {
        setLiveStats({
          totalUsers: data.totalUsers ?? 0,
          totalProblems: data.totalProblems ?? (problems?.length || 0),
          totalContests: data.totalContests ?? 0,
          totalSubmissions: data.totalSubmissions ?? 0
        });
      }
    } catch (e) {
      // fall back to local counts
      setLiveStats((prev) => ({
        ...prev,
        totalProblems: problems?.length || 0
      }));
    }
  };

  const loadUsers = async (page = 1) => {
    try {
      setUsersLoading(true);
      const res = await api.get('/admin/users', { params: { page, limit: 50 } });
      const data = res.data?.data || res.data || [];
      setUsers(Array.isArray(data) ? data : []);
    } catch (e) {
      toast.error('Failed to load users');
    } finally {
      setUsersLoading(false);
    }
  };

  const loadSystemStats = async () => {
    try {
      const res = await api.get('/admin/stats');
      setSystemStats(res.data?.data || res.data || null);
    } catch (e) {
      // ignore
    }
  };

  const handleUploadSignature = async () => {
    if (!signatureFile) return;
    try {
      setUploadingSig(true);
      const form = new FormData();
      form.append('signature', signatureFile);
      await api.post('/admin/upload/signature', form, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Signature uploaded');
      setSignatureFile(null);
    } catch (e) {
      toast.error('Upload failed');
    } finally {
      setUploadingSig(false);
    }
  };

  const handleBackup = async () => {
    try {
      setBackingUp(true);
      const res = await api.post('/admin/backup');
      toast.success(res.data?.message || 'Backup initiated');
    } catch (e) {
      toast.error('Backup failed');
    } finally {
      setBackingUp(false);
    }
  };

  const loadProblems = async () => {
    try {
      await dispatch(fetchProblems()).unwrap();
    } catch (error) {
      toast.error('Failed to load problems');
      console.error('Error loading problems:', error);
    }
  };

  const handleInputChange = (field, value) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setNewProblem(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setNewProblem(prev => ({
        ...prev,
        [field]: value
      }));
    }
  };

  const generateSlug = (title) => {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim('-');
  };

  const addTestCase = () => {
    setNewProblem(prev => ({
      ...prev,
      sampleTestCases: [...prev.sampleTestCases, { input: '', output: '', isHidden: false }]
    }));
  };

  const removeTestCase = (index) => {
    setNewProblem(prev => ({
      ...prev,
      sampleTestCases: prev.sampleTestCases.filter((_, i) => i !== index)
    }));
  };

  const updateTestCase = (index, field, value) => {
    setNewProblem(prev => ({
      ...prev,
      sampleTestCases: prev.sampleTestCases.map((testCase, i) => 
        i === index ? { ...testCase, [field]: value } : testCase
      )
    }));
  };

  const handleSubmitProblem = async () => {
    try {
      if (!newProblem.title || !newProblem.description) {
        toast.error('Please fill in all required fields');
        return;
      }

      if (!newProblem.slug) {
        newProblem.slug = generateSlug(newProblem.title);
      }

      // Prepare problem data for API
      const problemData = {
        ...newProblem,
        tags: newProblem.tags.split(',').map(tag => tag.trim()).filter(tag => tag),
        constraints: {
          timeLimit: newProblem.timeLimit,
          memoryLimit: newProblem.memoryLimit
        }
      };

      // Create problem using Redux action
      await dispatch(createNewProblem(problemData)).unwrap();
      
      toast.success('Problem created successfully!');
      setShowAddProblemModal(false);
      
      // Reset form
      setNewProblem({
        title: '',
        slug: '',
        description: '',
        difficulty: 'easy',
        category: 'dsa',
        tags: '',
        timeLimit: 1000,
        memoryLimit: 256,
        sampleTestCases: [{ input: '', output: '', isHidden: false }],
        codeTemplates: {
          javascript: '',
          python: '',
          java: '',
          cpp: ''
        },
        solution: ''
      });
    } catch (error) {
      toast.error(error.message || 'Failed to create problem');
      console.error('Error creating problem:', error);
    }
  };

  const renderDashboard = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="p-6">
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 rounded-lg">
              <Users className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Users</p>
              <p className="text-2xl font-bold text-gray-900">{liveStats.totalUsers}</p>
            </div>
          </div>
        </Card>
        
        <Card className="p-6">
          <div className="flex items-center">
            <div className="p-3 bg-green-100 rounded-lg">
              <Code className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Problems</p>
              <p className="text-2xl font-bold text-gray-900">{problems.length}</p>
            </div>
          </div>
        </Card>
        
        <Card className="p-6">
          <div className="flex items-center">
            <div className="p-3 bg-purple-100 rounded-lg">
              <Trophy className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Contests</p>
              <p className="text-2xl font-bold text-gray-900">{liveStats.totalContests}</p>
            </div>
          </div>
        </Card>
        
        <Card className="p-6">
          <div className="flex items-center">
            <div className="p-3 bg-orange-100 rounded-lg">
              <FileText className="h-6 w-6 text-orange-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Submissions</p>
              <p className="text-2xl font-bold text-gray-900">{liveStats.totalSubmissions}</p>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <Button 
              onClick={() => setShowAddProblemModal(true)}
              className="w-full justify-center"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add New Problem
            </Button>
            <Button variant="outline" className="w-full justify-center">
              <Trophy className="h-4 w-4 mr-2" />
              Create Contest
            </Button>
            <Button variant="outline" className="w-full justify-center">
              <Users className="h-4 w-4 mr-2" />
              Manage Users
            </Button>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Recent Activity</h3>
          <div className="space-y-3">
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="text-sm text-gray-600">New user registration</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span className="text-sm text-gray-600">Problem "Two Sum" solved by 5 users</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
              <span className="text-sm text-gray-600">New contest created</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );

  const renderUsers = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Users</h2>
        <Button variant="outline" onClick={() => loadUsers()}>Refresh</Button>
      </div>
      <Card>
        <div className="overflow-x-auto">
          {usersLoading ? (
            <div className="p-6 text-center text-gray-500">Loading users...</div>
          ) : users.length === 0 ? (
            <div className="p-6 text-center text-gray-500">No users found</div>
          ) : (
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Role</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Joined</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {users.map(u => (
                  <tr key={u._id}>
                    <td className="px-6 py-4">{u.name}</td>
                    <td className="px-6 py-4">{u.email}</td>
                    <td className="px-6 py-4"><Badge variant={u.role === 'admin' ? 'warning' : 'secondary'}>{u.role}</Badge></td>
                    <td className="px-6 py-4">{new Date(u.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Card>
    </div>
  );

  const renderSettingsAdmin = () => (
    <div className="space-y-6">
      <Card>
        <Card.Header>
          <Card.Title>System Actions</Card.Title>
        </Card.Header>
        <Card.Content>
          <div className="flex flex-col sm:flex-row gap-3">
            <Button onClick={handleBackup} disabled={backingUp}>{backingUp ? 'Backing up...' : 'Backup Database'}</Button>
          </div>
        </Card.Content>
      </Card>

      <Card>
        <Card.Header>
          <Card.Title>Certificate Signature</Card.Title>
        </Card.Header>
        <Card.Content>
          <div className="flex items-center gap-3">
            <input type="file" accept="image/*" onChange={(e) => setSignatureFile(e.target.files?.[0] || null)} />
            <Button variant="primary" onClick={handleUploadSignature} disabled={!signatureFile || uploadingSig}>
              {uploadingSig ? 'Uploading...' : 'Upload Signature'}
            </Button>
          </div>
        </Card.Content>
      </Card>

      <Card>
        <Card.Header>
          <Card.Title>System Stats</Card.Title>
        </Card.Header>
        <Card.Content>
          {systemStats ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded">
                <div className="text-sm text-gray-600 dark:text-gray-300">Submission Status Counts</div>
                <pre className="text-xs whitespace-pre-wrap mt-2">{JSON.stringify(systemStats.submissionStats, null, 2)}</pre>
              </div>
              <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded">
                <div className="text-sm text-gray-600 dark:text-gray-300">Contest Stats</div>
                <pre className="text-xs whitespace-pre-wrap mt-2">{JSON.stringify(systemStats.contestStats, null, 2)}</pre>
              </div>
              <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded">
                <div className="text-sm text-gray-600 dark:text-gray-300">Certificate Stats</div>
                <pre className="text-xs whitespace-pre-wrap mt-2">{JSON.stringify(systemStats.certificateStats, null, 2)}</pre>
              </div>
            </div>
          ) : (
            <div className="text-gray-500">No system stats loaded.</div>
          )}
        </Card.Content>
      </Card>
    </div>
  );

  const renderProblems = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Problem Management</h2>
        <Button onClick={() => setShowAddProblemModal(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Problem
        </Button>
      </div>

      <div className="flex space-x-2 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search problems..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          />
        </div>
      </div>

      <Card>
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-8 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500 mx-auto mb-4"></div>
              <p className="text-gray-500">Loading problems...</p>
            </div>
          ) : (problems || []).length === 0 ? (
            <div className="p-8 text-center">
              <Code className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No problems found</p>
              <p className="text-sm text-gray-400">Create your first problem to get started</p>
            </div>
          ) : (
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Problem</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Difficulty</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Submissions</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {(problems || [])
                  .filter(problem => problem && typeof problem === 'object')
                  .filter(problem => 
                    (problem.title && problem.title.toLowerCase().includes(searchTerm.toLowerCase())) ||
                    (problem.category && problem.category.toLowerCase().includes(searchTerm.toLowerCase()))
                  )
                  .map((problem) => (
                  <tr key={problem.id}>
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-900">{problem.title || 'Untitled'}</div>
                    </td>
                    <td className="px-6 py-4">
                      <Badge 
                        variant={
                          problem.difficulty === 'easy' ? 'success' : 
                          problem.difficulty === 'medium' ? 'warning' : 'error'
                        }
                      >
                        {problem.difficulty || 'unknown'}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {problem.category || 'uncategorized'}
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={problem.status === 'published' ? 'success' : 'warning'}>
                        {problem.status || 'draft'}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      <div className="flex items-center space-x-2">
                        <span>{problem.submissions || 0}</span>
                        {problem.successRate > 0 && (
                          <span className="text-xs text-gray-400">({problem.successRate}%)</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex space-x-2">
                        <Button size="sm" variant="outline">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="outline">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="outline" className="text-red-600 hover:text-red-700">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Card>
    </div>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return renderDashboard();
      case 'users':
        return renderUsers();
      case 'problems':
        return renderProblems();
      case 'settings':
        return renderSettingsAdmin();
      default:
        return renderDashboard();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Admin Dashboard</h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Manage your coding platform from one central location
          </p>
        </div>

        {/* Tabs */}
        <div className="mb-8">
          <div className="border-b border-gray-200 dark:border-gray-700">
            <nav className="-mb-px flex space-x-8">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`py-2 px-1 border-b-2 font-medium text-sm ${
                      activeTab === tab.id
                        ? 'border-primary-500 text-primary-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <Icon className="h-5 w-5 inline mr-2" />
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
          <div className="p-6">
            {renderTabContent()}
          </div>
        </div>

        {/* Add Problem Modal */}
        {showAddProblemModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Add New Problem</h2>
                <button
                  onClick={() => setShowAddProblemModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Basic Information */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Problem Title *
                    </label>
                    <input
                      type="text"
                      value={newProblem.title}
                      onChange={(e) => {
                        handleInputChange('title', e.target.value);
                        if (!newProblem.slug) {
                          handleInputChange('slug', generateSlug(e.target.value));
                        }
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                      placeholder="Enter problem title"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Slug
                    </label>
                    <input
                      type="text"
                      value={newProblem.slug}
                      onChange={(e) => handleInputChange('slug', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                      placeholder="auto-generated slug"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Difficulty
                    </label>
                    <select
                      value={newProblem.difficulty}
                      onChange={(e) => handleInputChange('difficulty', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    >
                      {difficulties.map(difficulty => (
                        <option key={difficulty} value={difficulty}>
                          {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Category
                    </label>
                    <select
                      value={newProblem.category}
                      onChange={(e) => handleInputChange('category', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    >
                      {categories.map(category => (
                        <option key={category} value={category}>
                          {category.charAt(0).toUpperCase() + category.slice(1)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Tags
                    </label>
                    <input
                      type="text"
                      value={newProblem.tags}
                      onChange={(e) => handleInputChange('tags', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                      placeholder="array, hash-table, two-pointers"
                    />
                  </div>
                </div>

                {/* Constraints */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Time Limit (ms)
                    </label>
                    <input
                      type="number"
                      value={newProblem.timeLimit}
                      onChange={(e) => handleInputChange('timeLimit', parseInt(e.target.value))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Memory Limit (MB)
                    </label>
                    <input
                      type="number"
                      value={newProblem.memoryLimit}
                      onChange={(e) => handleInputChange('memoryLimit', parseInt(e.target.value))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    />
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="mt-6">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Problem Description *
                </label>
                <textarea
                  value={newProblem.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  rows={6}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="Describe the problem in detail..."
                />
              </div>

              {/* Test Cases */}
              <div className="mt-6">
                <div className="flex justify-between items-center mb-4">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Sample Test Cases
                  </label>
                  <Button size="sm" variant="outline" onClick={addTestCase}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Test Case
                  </Button>
                </div>
                
                <div className="space-y-4">
                  {newProblem.sampleTestCases.map((testCase, index) => (
                    <div key={index} className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 border border-gray-200 rounded-lg">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Input
                        </label>
                        <textarea
                          value={testCase.input}
                          onChange={(e) => updateTestCase(index, 'input', e.target.value)}
                          rows={3}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                          placeholder="Test case input"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Expected Output
                        </label>
                        <textarea
                          value={testCase.output}
                          onChange={(e) => updateTestCase(index, 'output', e.target.value)}
                          rows={3}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                          placeholder="Expected output"
                        />
                      </div>
                      <div className="flex flex-col justify-between">
                        <div>
                          <label className="flex items-center">
                            <input
                              type="checkbox"
                              checked={testCase.isHidden}
                              onChange={(e) => updateTestCase(index, 'isHidden', e.target.checked)}
                              className="mr-2"
                            />
                            <span className="text-sm text-gray-700 dark:text-gray-300">Hidden</span>
                          </label>
                        </div>
                        {newProblem.sampleTestCases.length > 1 && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => removeTestCase(index)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Code Templates */}
              <div className="mt-6">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Code Templates
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      JavaScript
                    </label>
                    <textarea
                      value={newProblem.codeTemplates.javascript}
                      onChange={(e) => handleInputChange('codeTemplates.javascript', e.target.value)}
                      rows={4}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 font-mono text-sm"
                      placeholder="// JavaScript template code"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Python
                    </label>
                    <textarea
                      value={newProblem.codeTemplates.python}
                      onChange={(e) => handleInputChange('codeTemplates.python', e.target.value)}
                      rows={4}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 font-mono text-sm"
                      placeholder="# Python template code"
                    />
                  </div>
                </div>
              </div>

              {/* Solution */}
              <div className="mt-6">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Solution
                </label>
                <textarea
                  value={newProblem.solution}
                  onChange={(e) => handleInputChange('solution', e.target.value)}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="Provide the solution or explanation..."
                />
              </div>

              {/* Actions */}
              <div className="mt-8 flex justify-end space-x-3">
                <Button
                  variant="outline"
                  onClick={() => setShowAddProblemModal(false)}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSubmitProblem}
                  disabled={loading}
                  className="bg-primary-600 hover:bg-primary-700"
                >
                  {loading ? 'Creating...' : 'Create Problem'}
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Admin;
