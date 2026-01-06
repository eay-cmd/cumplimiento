import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Norms from './pages/Norms';
import Tasks from './pages/Tasks';
import UsersPage from './pages/Users';
import Settings from './pages/Settings';
import AccessLogs from './pages/AccessLogs';

// Protected Route Component
const ProtectedRoute = ({ children, roles }) => {
  const { token, loading, user } = useAuth();

  if (loading) return <div>Cargando...</div>;
  if (!token) return <Navigate to="/login" />;
  if (roles && !roles.includes(user?.role)) {
    return <Navigate to="/dashboard" />;
  }

  return children;
};

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route index element={<Navigate to="/dashboard" />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="norms" element={<Norms />} />
        <Route path="tasks" element={<Tasks />} />
        <Route path="tasks" element={<Tasks />} />
        <Route path="users" element={<ProtectedRoute roles={['admin']}><UsersPage /></ProtectedRoute>} />
        <Route path="access-logs" element={<ProtectedRoute roles={['admin']}><AccessLogs /></ProtectedRoute>} />
        <Route path="settings" element={<ProtectedRoute roles={['admin']}><Settings /></ProtectedRoute>} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </Router>
  );
}
