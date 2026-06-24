import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { loadUser } from './redux/authSlice';
import { Toaster } from 'react-hot-toast';

// Layout
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';

// Routing Guards
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';

// Pages
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Upload from './pages/Upload';
import Mapping from './pages/Mapping';
import ChartView from './pages/ChartView';
import History from './pages/History';
import AIInsights from './pages/AIInsights';
import AdminPanel from './pages/AdminPanel';

const App = () => {
  const dispatch = useDispatch();
  const location = useLocation();
  const { token, isAuthenticated } = useSelector((state) => state.auth);
  
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  useEffect(() => {
    if (token) {
      dispatch(loadUser());
    }
  }, [dispatch, token]);

  const toggleMobileSidebar = () => {
    setMobileSidebarOpen(!mobileSidebarOpen);
  };

  const noLayoutRoutes = ['/', '/login', '/register'];
  const showLayout = !noLayoutRoutes.includes(location.pathname);

  return (
    <div className="min-h-screen text-slate-100 flex">
      <Toaster
        position="top-right"
        toastOptions={{
          className: 'glass border border-slate-800 text-slate-100 text-xs font-semibold py-3 px-4 rounded-xl',
          duration: 3500,
          style: {
            background: '#0f172a',
          },
        }}
      />

      {showLayout && (
        <Sidebar isOpen={mobileSidebarOpen} toggleSidebar={toggleMobileSidebar} />
      )}

      <div className={`flex-1 flex flex-col min-w-0 ${showLayout ? 'lg:pl-64' : ''}`}>
        {showLayout && <Topbar onMenuToggle={toggleMobileSidebar} />}

        <main className={`flex-1 ${showLayout ? 'p-6 md:p-8' : ''}`}>
          <Routes>
            {/* Public */}
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Protected */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/upload"
              element={
                <ProtectedRoute>
                  <Upload />
                </ProtectedRoute>
              }
            />
            <Route
              path="/mapping/:uploadId"
              element={
                <ProtectedRoute>
                  <Mapping />
                </ProtectedRoute>
              }
            />
            {/* Accept fallback routing for mapping without id */}
            <Route
              path="/mapping"
              element={
                <ProtectedRoute>
                  <Mapping />
                </ProtectedRoute>
              }
            />
            <Route
              path="/chart/:analysisId"
              element={
                <ProtectedRoute>
                  <ChartView />
                </ProtectedRoute>
              }
            />
            <Route
              path="/history"
              element={
                <ProtectedRoute>
                  <History />
                </ProtectedRoute>
              }
            />
            <Route
              path="/insights/:uploadId"
              element={
                <ProtectedRoute>
                  <AIInsights />
                </ProtectedRoute>
              }
            />
            <Route
              path="/insights"
              element={
                <ProtectedRoute>
                  <AIInsights />
                </ProtectedRoute>
              }
            />

            {/* Administrative */}
            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <AdminPanel />
                </AdminRoute>
              }
            />

            {/* Fallback redirect */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export default App;
