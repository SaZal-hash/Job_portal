import { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Navigate } from 'react-router-dom';
import { verifyToken } from '../redux/authSlice';

const ProtectedRoute = ({ children }) => {
  const dispatch = useDispatch();
  const { isAuthenticated, loading } = useSelector((state) => state.auth);
  const [isVerifying, setIsVerifying] = useState(true);
  const token = localStorage.getItem('adminToken');

  useEffect(() => {
    const verifyAuth = async () => {
      if (token && !isAuthenticated) {
        try {
          await dispatch(verifyToken(token));
        } catch (error) {
          console.error('Token verification failed:', error);
          localStorage.removeItem('adminToken');
        }
      }
      setIsVerifying(false);
    };

    verifyAuth();
  }, [dispatch, isAuthenticated, token]);

  if (isVerifying || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!isAuthenticated && !token) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;