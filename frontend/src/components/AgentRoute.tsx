import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ROLES } from '../types/auth';

export function AgentRoute() {
  const { user } = useAuth();
  if (user?.role !== ROLES.AGENT) {
    return <Navigate to="/" replace />;
  }
  return <Outlet />;
}
