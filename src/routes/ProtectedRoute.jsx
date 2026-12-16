import { Navigate, Outlet, useLocation } from 'react-router-dom';

import { useAuth } from '@/hooks';
import { rememberReturnPath } from '@/utils/authRedirect';

const ProtectedRoute = () => {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return null;
  }

  if (!isAuthenticated) {
    rememberReturnPath(location.pathname);
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
