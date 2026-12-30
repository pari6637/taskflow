import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { PageLoader } from '../ui/Spinner';

export const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <PageLoader label="Verifying session..." />;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;

  return children;
};

export const GuestRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) return <PageLoader label="Loading TaskFlow..." />;
  if (user) return <Navigate to="/dashboard" replace />;

  return children;
};
