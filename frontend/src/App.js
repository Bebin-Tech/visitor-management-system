import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import AddVisitor from './pages/AddVisitor';
import VisitorList from './pages/VisitorList';
import Reports from './pages/Reports';
import QRScanner from './pages/QRScanner';
import UserManagement from './pages/UserManagement';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';

const MobileRedirect = () => {
  const location = useLocation();

  useEffect(() => {
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    if (isMobile) {
      // Try to open the mobile app using a custom URL scheme (e.g., shkvms://)
      // This works even if Universal Links are still being verified
      const appUrl = `shkvms://${location.pathname.substring(1)}`;
      const timeout = setTimeout(() => {
        // Fallback if app doesn't open
        console.log("App not detected, continuing on web.");
      }, 2500);

      window.location.href = appUrl;
      return () => clearTimeout(timeout);
    }
  }, [location]);

  return null;
};

const ProtectedRoute = ({ children }) => {
  const { user, loading } = React.useContext(AuthContext);
  if (loading) return <div>Loading...</div>;
  return user ? children : <Navigate to="/login" />;
};

const Layout = ({ children }) => (
  <div className="flex bg-gray-100 min-h-screen">
    <Sidebar />
    <div className="flex-1 flex flex-col">
      <Navbar />
      <main className="p-6">{children}</main>
    </div>
  </div>
);

function App() {
  return (
    <AuthProvider>
      <Router>
        <MobileRedirect />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<ProtectedRoute><Layout><Dashboard /></Layout></ProtectedRoute>} />
          <Route path="/visitors" element={<ProtectedRoute><Layout><VisitorList /></Layout></ProtectedRoute>} />
          <Route path="/add-visitor" element={<ProtectedRoute><Layout><AddVisitor /></Layout></ProtectedRoute>} />
          <Route path="/reports" element={<ProtectedRoute><Layout><Reports /></Layout></ProtectedRoute>} />
          <Route path="/scan" element={<ProtectedRoute><Layout><QRScanner /></Layout></ProtectedRoute>} />
          <Route path="/manage-users" element={<ProtectedRoute><Layout><UserManagement /></Layout></ProtectedRoute>} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
