import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { 
  Award, 
  Calendar, 
  User, 
  Download, 
  Share2, 
  Eye, 
  EyeOff, 
  Copy, 
  CheckCircle, 
  XCircle,
  Star,
  Trophy,
  Target,
  TrendingUp,
  Code,
  Clock,
  FileText,
  Settings,
  QrCode,
  ExternalLink,
  Shield,
  Lock
} from 'lucide-react';
import Card from '../../components/UI/Card';
import Button from '../../components/UI/Button';
import Badge from '../../components/UI/Badge';

const CertificateDetail = () => {
  const { id } = useParams();
  const [certificate, setCertificate] = useState({
    id: id || '1',
    title: 'Advanced Algorithm Mastery',
    type: 'achievement',
    description: 'This certificate is awarded to users who have demonstrated exceptional proficiency in solving complex algorithmic problems and have achieved outstanding results in competitive programming contests.',
    issuedDate: '2024-01-15',
    expiryDate: '2025-01-15',
    verificationCode: 'CERT-2024-001-ALGO-MASTER',
    status: 'valid',
    issuer: 'CodePro Platform',
    recipient: 'Bhargavprasad',
    recipientEmail: 'bhargav@example.com',
    achievements: [
      'Solved 100+ algorithmic problems',
      'Achieved 90%+ acceptance rate',
      'Participated in 15+ contests',
      'Won 3 contest championships',
      'Maintained 30+ day solving streak'
    ],
    criteria: [
      'Minimum 100 problems solved',
      'Acceptance rate above 85%',
      'Active participation in contests',
      'Consistent problem-solving activity',
      'Quality of solutions submitted'
    ],
    metadata: {
      totalProblems: 125,
      acceptanceRate: 92.5,
      contestsParticipated: 18,
      contestsWon: 3,
      longestStreak: 35,
      totalPoints: 4500,
      rank: 250
    },
    isPublic: true,
    isVerified: true,
    verificationUrl: 'https://codepro.com/verify/CERT-2024-001-ALGO-MASTER'
  });

  const [verificationResult, setVerificationResult] = useState(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [showQRCode, setShowQRCode] = useState(false);
  const [copied, setCopied] = useState(false);

  const getTypeColor = (type) => {
    switch (type) {
      case 'achievement':
        return 'success';
      case 'completion':
        return 'primary';
      case 'participation':
        return 'warning';
      case 'excellence':
        return 'error';
      default:
        return 'secondary';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'valid':
        return 'success';
      case 'expired':
        return 'error';
      case 'revoked':
        return 'error';
      case 'pending':
        return 'warning';
      default:
        return 'secondary';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const handleVerify = async () => {
    setIsVerifying(true);
    
    // Simulate API call
    setTimeout(() => {
      setVerificationResult({
        isValid: true,
        message: 'Certificate verified successfully!',
        verifiedAt: new Date().toISOString(),
        verifiedBy: 'CodePro Verification System'
      });
      setIsVerifying(false);
    }, 2000);
  };

  const handleDownload = () => {
    // Simulate PDF download
    console.log('Downloading certificate...');
    // In real implementation, this would trigger a PDF download
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: certificate.title,
        text: `Check out my ${certificate.title} certificate!`,
        url: certificate.verificationUrl
      });
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(certificate.verificationUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleCopyVerificationCode = () => {
    navigator.clipboard.writeText(certificate.verificationCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const renderCertificateHeader = () => (
    <div className="bg-gradient-to-r from-primary-500 to-primary-600 rounded-lg p-8 text-white mb-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="p-3 bg-white bg-opacity-20 rounded-full">
            <Award className="h-8 w-8" />
          </div>
          <div>
            <h1 className="text-3xl font-bold mb-2">{certificate.title}</h1>
            <p className="text-primary-100 max-w-2xl">{certificate.description}</p>
          </div>
        </div>
        <div className="text-right">
          <Badge variant="light" size="lg" className="mb-2">
            {certificate.type.toUpperCase()}
          </Badge>
          <div className="text-sm text-primary-100">
            Issued by {certificate.issuer}
          </div>
        </div>
      </div>
    </div>
  );

  const renderCertificateInfo = () => (
    <Card>
      <Card.Content className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Certificate Details</h3>
            <div className="space-y-3">
              <div className="flex items-center">
                <User className="h-5 w-5 text-gray-400 mr-3" />
                <span className="text-gray-600 dark:text-gray-400">
                  <strong>Recipient:</strong> {certificate.recipient}
                </span>
              </div>
              <div className="flex items-center">
                <Calendar className="h-5 w-5 text-gray-400 mr-3" />
                <span className="text-gray-600 dark:text-gray-400">
                  <strong>Issued:</strong> {formatDate(certificate.issuedDate)}
                </span>
              </div>
              <div className="flex items-center">
                <Calendar className="h-5 w-5 text-gray-400 mr-3" />
                <span className="text-gray-600 dark:text-gray-400">
                  <strong>Expires:</strong> {formatDate(certificate.expiryDate)}
                </span>
              </div>
              <div className="flex items-center">
                <Shield className="h-5 w-5 text-gray-400 mr-3" />
                <span className="text-gray-600 dark:text-gray-400">
                  <strong>Status:</strong> 
                  <Badge variant={getStatusColor(certificate.status)} size="sm" className="ml-2">
                    {certificate.status}
                  </Badge>
                </span>
              </div>
            </div>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Verification</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded">
                <span className="text-sm text-gray-600 dark:text-gray-400">Verification Code</span>
                <div className="flex items-center space-x-2">
                  <code className="text-sm font-mono bg-gray-200 dark:bg-gray-600 px-2 py-1 rounded">
                    {certificate.verificationCode}
                  </code>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={handleCopyVerificationCode}
                    className="p-1"
                  >
                    {copied ? <CheckCircle className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4" />}
                  </Button>
                </div>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded">
                <span className="text-sm text-gray-600 dark:text-gray-400">Verification URL</span>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => window.open(certificate.verificationUrl, '_blank')}
                  className="flex items-center"
                >
                  <ExternalLink className="h-4 w-4 mr-1" />
                  Open
                </Button>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded">
                <span className="text-sm text-gray-600 dark:text-gray-400">QR Code</span>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => setShowQRCode(!showQRCode)}
                  className="flex items-center"
                >
                  {showQRCode ? <EyeOff className="h-4 w-4" /> : <QrCode className="h-4 w-4" />}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </Card.Content>
    </Card>
  );

  const renderAchievements = () => (
    <Card>
      <Card.Header>
        <Card.Title>Achievements & Criteria</Card.Title>
      </Card.Header>
      <Card.Content>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Achievements Earned</h4>
            <div className="space-y-2">
              {certificate.achievements.map((achievement, index) => (
                <div key={index} className="flex items-center p-2 bg-green-50 dark:bg-green-900/20 rounded">
                  <CheckCircle className="h-4 w-4 text-green-600 mr-2" />
                  <span className="text-sm text-gray-700 dark:text-gray-300">{achievement}</span>
                </div>
              ))}
            </div>
          </div>
          
          <div>
            <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Eligibility Criteria</h4>
            <div className="space-y-2">
              {certificate.criteria.map((criterion, index) => (
                <div key={index} className="flex items-center p-2 bg-blue-50 dark:bg-blue-900/20 rounded">
                  <Target className="h-4 w-4 text-blue-600 mr-2" />
                  <span className="text-sm text-gray-700 dark:text-gray-300">{criterion}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Card.Content>
    </Card>
  );

  const renderStatistics = () => (
    <Card>
      <Card.Header>
        <Card.Title>Performance Statistics</Card.Title>
      </Card.Header>
      <Card.Content>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <div className="text-2xl font-bold text-primary-600">{certificate.metadata.totalProblems}</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Problems Solved</div>
          </div>
          <div className="text-center p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <div className="text-2xl font-bold text-green-600">{certificate.metadata.acceptanceRate}%</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Acceptance Rate</div>
          </div>
          <div className="text-center p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <div className="text-2xl font-bold text-orange-600">{certificate.metadata.contestsWon}</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Contests Won</div>
          </div>
          <div className="text-center p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <div className="text-2xl font-bold text-purple-600">{certificate.metadata.totalPoints}</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Total Points</div>
          </div>
        </div>
      </Card.Content>
    </Card>
  );

  const renderVerification = () => (
    <Card>
      <Card.Header>
        <Card.Title>Verify Certificate</Card.Title>
      </Card.Header>
      <Card.Content>
        <div className="text-center p-8">
          {verificationResult ? (
            <div className="space-y-4">
              <div className={`p-4 rounded-full mx-auto w-16 h-16 flex items-center justify-center ${
                verificationResult.isValid ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
              }`}>
                {verificationResult.isValid ? (
                  <CheckCircle className="h-8 w-8" />
                ) : (
                  <XCircle className="h-8 w-8" />
                )}
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                {verificationResult.message}
              </h3>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Verified at: {new Date(verificationResult.verifiedAt).toLocaleString()}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                By: {verificationResult.verifiedBy}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-4 bg-blue-100 dark:bg-blue-900/20 rounded-full mx-auto w-16 h-16 flex items-center justify-center">
                <Shield className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Verify Certificate Authenticity
              </h3>
              <p className="text-gray-600 dark:text-gray-400 max-w-md mx-auto">
                Click the button below to verify this certificate's authenticity using our secure verification system.
              </p>
              <Button 
                variant="primary" 
                onClick={handleVerify}
                disabled={isVerifying}
                className="flex items-center"
              >
                {isVerifying ? (
                  <>
                    <Clock className="h-4 w-4 mr-2 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  <>
                    <Shield className="h-4 w-4 mr-2" />
                    Verify Certificate
                  </>
                )}
              </Button>
            </div>
          )}
        </div>
      </Card.Content>
    </Card>
  );

  const renderActions = () => (
    <div className="flex flex-wrap gap-4 justify-center">
      <Button variant="primary" onClick={handleDownload} className="flex items-center">
        <Download className="h-4 w-4 mr-2" />
        Download PDF
      </Button>
      
      <Button variant="outline" onClick={handleShare} className="flex items-center">
        <Share2 className="h-4 w-4 mr-2" />
        Share Certificate
      </Button>
      
      <Button variant="outline" onClick={handleVerify} className="flex items-center">
        <Shield className="h-4 w-4 mr-2" />
        Verify Again
      </Button>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Certificate Header */}
      {renderCertificateHeader()}

      {/* Certificate Information */}
      {renderCertificateInfo()}

      {/* Achievements & Criteria */}
      {renderAchievements()}

      {/* Performance Statistics */}
      {renderStatistics()}

      {/* Verification Section */}
      {renderVerification()}

      {/* Action Buttons */}
      <div className="mt-8">
        {renderActions()}
      </div>

      {/* QR Code Modal */}
      {showQRCode && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-sm mx-4">
            <div className="text-center">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">QR Code</h3>
              <div className="w-48 h-48 bg-gray-200 dark:bg-gray-700 rounded-lg flex items-center justify-center mb-4">
                <QrCode className="h-24 w-24 text-gray-400" />
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                Scan this QR code to verify the certificate
              </p>
              <Button variant="outline" onClick={() => setShowQRCode(false)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CertificateDetail;
