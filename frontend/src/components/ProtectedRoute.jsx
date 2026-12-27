import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';

export default function ProtectedRoute({ admin = false }) {
  const { token, member } = useSelector((state) => state.auth);
  const location = useLocation();
  if (!token) return <Navigate to="/connexion" state={{ from: location.pathname }} replace />;
  if (admin && member.role !== 'admin') return <Navigate to="/" replace />;
  return <Outlet />;
}
