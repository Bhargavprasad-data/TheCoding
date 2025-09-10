import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { exchangeCodeForToken } from '../../services/oauthService';
import { login } from '../../slices/authSlice';
import Layout from '../../components/Layout/Layout';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import toast from 'react-hot-toast';

const OAuthCallback = () => {
  const { provider } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const handleOAuthCallback = async () => {
      try {
        // Get the authorization code from URL parameters
        const urlParams = new URLSearchParams(location.search);
        const code = urlParams.get('code');
        const error = urlParams.get('error');

        if (error) {
          throw new Error(`OAuth error: ${error}`);
        }

        if (!code) {
          throw new Error('No authorization code received');
        }

        // Exchange the code for tokens
        const result = await exchangeCodeForToken(provider, code);
        
        // Store the tokens and user data
        if (result.token) {
          localStorage.setItem('token', result.token);
          if (result.user) {
            localStorage.setItem('user', JSON.stringify(result.user));
          }
          
          // Dispatch login action to update Redux state
          dispatch(login({ token: result.token, user: result.user }));
          
          toast.success(`${provider.charAt(0).toUpperCase() + provider.slice(1)} login successful!`);
          navigate('/dashboard');
        } else {
          throw new Error('No token received from server');
        }
      } catch (error) {
        console.error('OAuth callback error:', error);
        setError(error.message);
        toast.error(`OAuth authentication failed: ${error.message}`);
        navigate('/login');
      } finally {
        setLoading(false);
      }
    };

    handleOAuthCallback();
  }, [provider, location, navigate, dispatch]);

  if (loading) {
    return (
      <Layout showFooter={false}>
        <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
          <div className="text-center">
            <LoadingSpinner size="lg" />
            <p className="mt-4 text-gray-600 dark:text-gray-400">
              Completing {provider} authentication...
            </p>
          </div>
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout showFooter={false}>
        <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
          <div className="text-center">
            <div className="text-red-500 text-6xl mb-4">⚠️</div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Authentication Failed
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              {error}
            </p>
            <button
              onClick={() => navigate('/login')}
              className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700"
            >
              Back to Login
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  return null;
};

export default OAuthCallback;
