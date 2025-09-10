import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout/Layout';
import ProtectedRoute from './components/Auth/ProtectedRoute';
import AdminRoute from './components/Auth/AdminRoute';

// Public pages
import Home from './pages/Home';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import AdminLogin from './pages/Auth/AdminLogin';
import AdminSignup from './pages/Auth/AdminSignup';
import OAuthCallback from './pages/Auth/OAuthCallback';
import NotFound from './pages/NotFound';

// Protected pages
import Dashboard from './pages/Dashboard/Dashboard';
import ProblemsList from './pages/Problems/ProblemsList';
import ProblemDetail from './pages/Problems/ProblemDetail';
import Contests from './pages/Contests';
import ContestDetail from './pages/Contests/ContestDetail';
import Profile from './pages/Profile';
import Certificates from './pages/Certificates';
import CertificateDetail from './pages/Certificates/CertificateDetail';
import Leaderboard from './pages/Leaderboard';

// Admin pages
import Admin from './pages/Admin';
import ForgotPassword from './pages/Auth/ForgotPassword';
import ResetPassword from './pages/Auth/ResetPassword';

function App() {
  return (
    <div className="App">
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/signup" element={<AdminSignup />} />
        <Route path="/oauth/callback" element={<OAuthCallback />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />
        
        {/* Protected routes */}
        <Route path="/leaderboard" element={
          <ProtectedRoute>
            <Layout>
              <Leaderboard />
            </Layout>
          </ProtectedRoute>
        } />
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <Layout>
              <Dashboard />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/problems" element={
          <ProtectedRoute>
            <Layout>
              <ProblemsList />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/problems/:slug" element={
          <ProtectedRoute>
            <Layout>
              <ProblemDetail />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/contests" element={
          <ProtectedRoute>
            <Layout>
              <Contests />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/contests/:id" element={
          <ProtectedRoute>
            <Layout>
              <ContestDetail />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/profile" element={
          <ProtectedRoute>
            <Layout>
              <Profile />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/certificates" element={
          <ProtectedRoute>
            <Layout>
              <Certificates />
            </Layout>
          </ProtectedRoute>
        } />
        
        <Route path="/certificates/:id" element={
          <ProtectedRoute>
            <Layout>
              <CertificateDetail />
            </Layout>
          </ProtectedRoute>
        } />
        
        {/* Admin routes */}
        <Route path="/admin" element={
          <AdminRoute>
            <Layout>
              <Admin />
            </Layout>
          </AdminRoute>
        } />
        
        {/* Public certificate verification route */}
        <Route path="/verify/:code" element={<CertificateDetail />} />
        
        {/* 404 route */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </div>
  );
}

export default App;
