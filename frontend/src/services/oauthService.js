// OAuth Configuration
const OAUTH_CONFIG = {
  google: {
    clientId: process.env.REACT_APP_GOOGLE_CLIENT_ID || 'your-google-client-id',
    redirectUri: `${window.location.origin}/auth/google/callback`,
    scope: 'email profile',
    authUrl: 'https://accounts.google.com/o/oauth2/v2/auth'
  },
  github: {
    clientId: process.env.REACT_APP_GITHUB_CLIENT_ID || 'your-github-client-id',
    redirectUri: `${window.location.origin}/auth/github/callback`,
    scope: 'user:email',
    authUrl: 'https://github.com/login/oauth/authorize'
  }
};

// Generate OAuth URL for Google
export const getGoogleAuthUrl = () => {
  const params = new URLSearchParams({
    client_id: OAUTH_CONFIG.google.clientId,
    redirect_uri: OAUTH_CONFIG.google.redirectUri,
    response_type: 'code',
    scope: OAUTH_CONFIG.google.scope,
    access_type: 'offline',
    prompt: 'consent'
  });
  
  return `${OAUTH_CONFIG.google.authUrl}?${params.toString()}`;
};

// Generate OAuth URL for GitHub
export const getGitHubAuthUrl = () => {
  const params = new URLSearchParams({
    client_id: OAUTH_CONFIG.github.clientId,
    redirect_uri: OAUTH_CONFIG.github.redirectUri,
    scope: OAUTH_CONFIG.github.scope
  });
  
  return `${OAUTH_CONFIG.github.authUrl}?${params.toString()}`;
};

// Handle OAuth redirect
export const handleOAuthRedirect = (provider) => {
  const authUrl = provider === 'google' ? getGoogleAuthUrl() : getGitHubAuthUrl();
  window.location.href = authUrl;
};

// Exchange authorization code for tokens
export const exchangeCodeForToken = async (provider, code) => {
  try {
    const response = await fetch(`/api/auth/${provider}/callback`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ code }),
    });

    if (!response.ok) {
      throw new Error('Failed to authenticate');
    }

    return await response.json();
  } catch (error) {
    throw new Error(`OAuth authentication failed: ${error.message}`);
  }
};

export default {
  getGoogleAuthUrl,
  getGitHubAuthUrl,
  handleOAuthRedirect,
  exchangeCodeForToken
};
