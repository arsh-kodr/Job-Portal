// src/hooks/useAuth.js
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { loginStart, loginSuccess, loginFailure, logout } from '../redux/authSlice';

export const useAuth = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, isAuthenticated, loading, error } = useSelector((state) => state.auth);

  const login = async (email, password, role) => {
    dispatch(loginStart());
    try {
      // Your login API call here
      const response = await fetch('http://localhost:5000/api/v1/user/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password, role }),
        credentials: 'include'
      });

      const data = await response.json();
      
      if (response.ok) {
        dispatch(loginSuccess({ user: data.user, token: data.token }));
        navigate(role === 'student' ? '/student/dashboard' : '/recruiter/dashboard');
      } else {
        throw new Error(data.message || 'Login failed');
      }
    } catch (error) {
      dispatch(loginFailure(error.message));
      throw error;
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('http://localhost:5000/api/v1/user/auth/logout', {
        method: 'POST',
        credentials: 'include'
      });
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      dispatch(logout());
      navigate('/login');
    }
  };

  return {
    user,
    isAuthenticated,
    loading,
    error,
    login,
    logout: handleLogout
  };
};