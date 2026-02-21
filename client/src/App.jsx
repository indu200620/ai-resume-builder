import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useDispatch, useSelector } from 'react-redux';
import { loadUser } from './store/authSlice';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Editor from './pages/Editor';
import PublicResume from './pages/PublicResume';
import './index.css';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useSelector((state) => state.auth);
  if (loading) return <div className="loading-container" style={{ minHeight: '100vh' }}><div className="spinner"></div></div>;
  return user ? children : <Navigate to="/login" />;
};

const GuestRoute = ({ children }) => {
  const { user, loading } = useSelector((state) => state.auth);
  if (loading && !user) return <div className="loading-container" style={{ minHeight: '100vh' }}><div className="spinner"></div></div>;
  if (user) return <Navigate to="/dashboard" />;
  return children;
};

function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(loadUser());
  }, [dispatch]);

  return (
    <Router>
      <Toaster position="top-right" toastOptions={{
        style: { background: '#1A1A3E', color: '#fff', border: '1px solid #2A2A5A', borderRadius: '12px', fontFamily: 'Inter, sans-serif' },
        success: { iconTheme: { primary: '#00D4AA', secondary: '#fff' } },
        error: { iconTheme: { primary: '#FF4757', secondary: '#fff' } },
      }} />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
        <Route path="/signup" element={<GuestRoute><Signup /></GuestRoute>} />
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/editor/:id" element={<ProtectedRoute><Editor /></ProtectedRoute>} />
        <Route path="/resume/:shareId" element={<PublicResume />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;
