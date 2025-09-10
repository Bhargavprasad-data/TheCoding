import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { 
  Award, 
  Download, 
  Eye, 
  Filter, 
  Search, 
  Calendar,
  Trophy,
  Star,
  CheckCircle,
  Clock
} from 'lucide-react';
import Card from '../components/UI/Card';
import Button from '../components/UI/Button';
import Badge from '../components/UI/Badge';

const Certificates = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [sortBy, setSortBy] = useState('date');

  // Mock certificates data
  const mockCertificates = [
    {
      id: 1,
      title: 'Problem Solving Champion',
      type: 'achievement',
      issuedDate: '2024-01-15',
      expiryDate: null,
      status: 'active',
      description: 'Awarded for solving 50+ problems with 90%+ accuracy',
      achievement: '50 Problems Solved',
      issuer: 'CodePlatform',
      verificationCode: 'CERT-001-2024',
      image: '/certificate-1.jpg'
    },
    {
      id: 2,
      title: 'Weekly Contest Winner',
      type: 'contest',
      issuedDate: '2024-01-10',
      expiryDate: null,
      status: 'active',
      description: 'First place in Weekly Contest #15',
      achievement: '1st Place',
      issuer: 'CodePlatform',
      verificationCode: 'CERT-002-2024',
      image: '/certificate-2.jpg'
    },
    {
      id: 3,
      title: 'Algorithm Master',
      type: 'skill',
      issuedDate: '2024-01-05',
      expiryDate: '2025-01-05',
      status: 'active',
      description: 'Demonstrated mastery in advanced algorithms',
      achievement: 'Advanced Level',
      issuer: 'CodePlatform',
      verificationCode: 'CERT-003-2024',
      image: '/certificate-3.jpg'
    },
    {
      id: 4,
      title: 'Data Structures Expert',
      type: 'skill',
      issuedDate: '2024-01-01',
      expiryDate: '2025-01-01',
      status: 'expired',
      description: 'Completed advanced data structures course',
      achievement: 'Expert Level',
      issuer: 'CodePlatform',
      verificationCode: 'CERT-004-2024',
      image: '/certificate-4.jpg'
    }
  ];

  const certificateTypes = [
    { value: 'all', label: 'All Types' },
    { value: 'achievement', label: 'Achievements' },
    { value: 'contest', label: 'Contests' },
    { value: 'skill', label: 'Skills' }
  ];

  const sortOptions = [
    { value: 'date', label: 'Issue Date' },
    { value: 'title', label: 'Title' },
    { value: 'type', label: 'Type' },
    { value: 'status', label: 'Status' }
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'success';
      case 'expired':
        return 'error';
      case 'pending':
        return 'warning';
      default:
        return 'secondary';
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'achievement':
        return 'primary';
      case 'contest':
        return 'warning';
      case 'skill':
        return 'info';
      default:
        return 'secondary';
    }
  };

  const filteredCertificates = mockCertificates
    .filter(cert => 
      (filterType === 'all' || cert.type === filterType) &&
      (cert.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
       cert.description.toLowerCase().includes(searchTerm.toLowerCase()))
    )
    .sort((a, b) => {
      switch (sortBy) {
        case 'date':
          return new Date(b.issuedDate) - new Date(a.issuedDate);
        case 'title':
          return a.title.localeCompare(b.title);
        case 'type':
          return a.type.localeCompare(b.type);
        case 'status':
          return a.status.localeCompare(b.status);
        default:
          return 0;
      }
    });

  const handleDownload = (certificate) => {
    // Mock download functionality
    console.log(`Downloading certificate: ${certificate.title}`);
    // In real implementation, this would trigger a PDF download
  };

  const handleView = (certificate) => {
    // Mock view functionality
    console.log(`Viewing certificate: ${certificate.title}`);
    // In real implementation, this would open a modal or navigate to detail page
  };

  const handleVerify = (verificationCode) => {
    // Mock verification functionality
    console.log(`Verifying certificate: ${verificationCode}`);
    // In real implementation, this would open verification page
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          My Certificates
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Track your achievements and skills with verifiable certificates.
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card className="bg-gradient-to-r from-blue-500 to-blue-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Total Certificates</p>
              <p className="text-2xl font-bold">{mockCertificates.length}</p>
            </div>
            <Award className="h-8 w-8 opacity-90" />
          </div>
        </Card>
        
        <Card className="bg-gradient-to-r from-green-500 to-green-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Active</p>
              <p className="text-2xl font-bold">
                {mockCertificates.filter(c => c.status === 'active').length}
              </p>
            </div>
            <CheckCircle className="h-8 w-8 opacity-90" />
          </div>
        </Card>
        
        <Card className="bg-gradient-to-r from-purple-500 to-purple-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Achievements</p>
              <p className="text-2xl font-bold">
                {mockCertificates.filter(c => c.type === 'achievement').length}
              </p>
            </div>
            <Star className="h-8 w-8 opacity-90" />
          </div>
        </Card>
        
        <Card className="bg-gradient-to-r from-orange-500 to-orange-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Contest Wins</p>
              <p className="text-2xl font-bold">
                {mockCertificates.filter(c => c.type === 'contest').length}
              </p>
            </div>
            <Trophy className="h-8 w-8 opacity-90" />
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
              placeholder="Search certificates..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        
        <select
          className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
        >
          {certificateTypes.map(type => (
            <option key={type.value} value={type.value}>{type.label}</option>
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

      {/* Certificates Grid */}
      {filteredCertificates.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCertificates.map((certificate) => (
            <Card key={certificate.id} className="hover:shadow-lg transition-shadow">
              <Card.Content className="p-6">
                {/* Certificate Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-2">
                    <Award className="h-6 w-6 text-primary-600" />
                    <Badge variant={getTypeColor(certificate.type)} size="sm">
                      {certificate.type}
                    </Badge>
                  </div>
                  <Badge variant={getStatusColor(certificate.status)} size="sm">
                    {certificate.status}
                  </Badge>
                </div>

                {/* Certificate Title */}
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  {certificate.title}
                </h3>

                {/* Achievement */}
                <div className="mb-3">
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Achievement</p>
                  <p className="font-medium text-gray-900 dark:text-white">{certificate.achievement}</p>
                </div>

                {/* Description */}
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
                  {certificate.description}
                </p>

                {/* Details */}
                <div className="space-y-2 mb-4">
                  <div className="flex items-center text-sm text-gray-500">
                    <Calendar className="h-4 w-4 mr-2" />
                    <span>Issued: {new Date(certificate.issuedDate).toLocaleDateString()}</span>
                  </div>
                  {certificate.expiryDate && (
                    <div className="flex items-center text-sm text-gray-500">
                      <Clock className="h-4 w-4 mr-2" />
                      <span>Expires: {new Date(certificate.expiryDate).toLocaleDateString()}</span>
                    </div>
                  )}
                  <div className="text-sm text-gray-500">
                    <span className="font-medium">Verification Code:</span> {certificate.verificationCode}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => handleView(certificate)}
                    className="flex-1"
                  >
                    <Eye className="h-4 w-4 mr-2" />
                    View
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => handleDownload(certificate)}
                    className="flex-1"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Download
                  </Button>
                </div>

                {/* Verify Button */}
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => handleVerify(certificate.verificationCode)}
                  className="w-full mt-2"
                >
                  Verify Certificate
                </Button>
              </Card.Content>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <Card.Content>
            <div className="text-center py-12">
              <Award className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                No Certificates Found
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                {searchTerm || filterType !== 'all' 
                  ? 'Try adjusting your search or filters.'
                  : 'Start solving problems and participating in contests to earn certificates!'
                }
              </p>
              {(searchTerm || filterType !== 'all') && (
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setSearchTerm('');
                    setFilterType('all');
                  }}
                >
                  Clear Filters
                </Button>
              )}
            </div>
          </Card.Content>
        </Card>
      )}

      {/* Verification Section */}
      <div className="mt-12">
        <Card>
          <Card.Header>
            <Card.Title>Verify a Certificate</Card.Title>
          </Card.Header>
          <Card.Content>
            <div className="max-w-md">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                Enter a verification code to check the authenticity of any certificate.
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Enter verification code..."
                  className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                />
                <Button variant="primary">
                  Verify
                </Button>
              </div>
            </div>
          </Card.Content>
        </Card>
      </div>
    </div>
  );
};

export default Certificates;
