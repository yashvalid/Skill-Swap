import React, { Suspense, lazy } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Layout from './components/Layout';
import LandingPage from './pages/LandingPage';
import VideoCallModal from './components/VideoCallModal';
import ProtectedRoute from './components/ProtectedRoute';

const Marketplace = lazy(() => import('./pages/Marketplace'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Profile = lazy(() => import('./pages/Profile'));
const Login = lazy(() => import('./pages/Login'));
const Messaging = lazy(() => import('./pages/Messaging'));
const Feed = lazy(() => import('./pages/Feed'));
const SwapFlow = lazy(() => import('./pages/SwapFlow'));
const Docs = lazy(() => import('./pages/Docs'));
const UserProfile = lazy(() => import('./pages/UserProfile'));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'));

const PageLoader = () => (
  <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-14 space-y-6">
    <div className="h-8 w-56 skeleton-shimmer" />
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="h-44 skeleton-shimmer rounded-xl" />
      <div className="h-44 skeleton-shimmer rounded-xl" />
      <div className="h-44 skeleton-shimmer rounded-xl" />
    </div>
  </div>
);

const NotFound = () => (
  <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-24 text-center">
    <div className="ui-card max-w-md mx-auto p-8 space-y-4">
      <p className="font-mono text-sm font-semibold text-[#5B687D] tabular-nums">404</p>
      <h1 className="heading-h1 text-2xl text-[#111827]">Page not found</h1>
      <p className="text-sm text-[#475569]">
        The page you requested does not exist or may have moved.
      </p>
      <Link to="/" className="btn btn-primary inline-flex">
        Return home
      </Link>
    </div>
  </div>
);

function App() {
  return (
    <>
      <VideoCallModal />
      <Layout>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<LandingPage />} />

            {/* Public browsing routes */}
            <Route path="/marketplace" element={<Marketplace />} />
            <Route path="/feed" element={<Feed />} />
            <Route path="/docs" element={<Docs />} />
            <Route path="/privacy" element={<PrivacyPolicy />} />
            <Route path="/privacy-policy" element={<PrivacyPolicy />} />
            <Route path="/login" element={<Login />} />
            <Route path="/profile/:id" element={<UserProfile />} />

            {/* Member authenticated routes */}
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>}
            />

            <Route path="/profile" element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>}
            />

            <Route path="/messages" element={
              <ProtectedRoute>
                <Messaging />
              </ProtectedRoute>}
            />

            <Route path="/swap-flow" element={
              <ProtectedRoute>
                <SwapFlow />
              </ProtectedRoute>}
            />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </Layout>
      <Toaster
        position="top-right"
        containerStyle={{ zIndex: 500 }}
        toastOptions={{
          style: {
            background: '#FFFFFF',
            color: '#111827',
            border: '1px solid #E2E8F0',
            borderRadius: '10px',
            fontFamily: "'Figtree', ui-sans-serif, system-ui, sans-serif",
            fontSize: '0.875rem',
            boxShadow: '0 8px 24px rgba(15, 23, 42, 0.12)',
          },
          success: {
            iconTheme: {
              primary: '#047857',
              secondary: '#FFFFFF',
            },
          },
          error: {
            iconTheme: {
              primary: '#DC2626',
              secondary: '#FFFFFF',
            },
          },
        }}
      />
    </>
  );
}

export default App;
