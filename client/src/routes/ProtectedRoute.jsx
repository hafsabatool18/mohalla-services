import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/Loader';

const ProtectedRoute = ({ roles }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <Loader />;                      // abhi getMe ka jawab nahi aaya
  if (!user) return <Navigate to='/login' state={{ from: location }} replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to='/' replace />;
  return <Outlet />;                                   // andar wala page dikhao
};

export default ProtectedRoute;