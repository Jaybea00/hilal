// hooks/useAuthGuard.ts
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export const useAuthGuard = () => {
  const navigate = useNavigate();

  useEffect(() => {
    console.log('🔄 AuthGuard: Checking authentication...');
    console.log('📍 Current URL:', window.location.href);
    console.log('🏠 Window context:', window === window.top ? 'Main window' : 'Iframe');
    
    const token = localStorage.getItem('token');
    console.log('🔑 Token in localStorage:', token ? 'EXISTS' : 'NULL/UNDEFINED');
    
    if (!token) {
      console.log('🚫 NO TOKEN FOUND - Redirecting to login');
      console.log('💾 localStorage content:', localStorage);
      
      // Clear any potential stale data
      localStorage.removeItem('userRole');
      localStorage.removeItem('user');
      localStorage.removeItem('unEncryptedUser');
      localStorage.removeItem('agentId');
      
      // Force redirect
      navigate('/login', { replace: true });
      return;
    }
    
    console.log('✅ Token found - Access granted');
    
  }, [navigate]);
};