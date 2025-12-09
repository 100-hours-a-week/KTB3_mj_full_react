// src/contexts/AuthContext.jsx
import { createContext, useContext, useState, useEffect } from 'react';
import { login as loginApi, logout as logoutApi } from '../apis/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 페이지 로드 시 localStorage에서 복원
    const savedToken = localStorage.getItem('token');
    const savedUser = localStorage.getItem('currentUser');
    
    console.log('[AuthContext] Restoring from localStorage');
    console.log('[AuthContext] savedToken:', savedToken ? savedToken.substring(0, 20) + '...' : 'null');
    console.log('[AuthContext] savedUser:', savedUser);
    
    if (savedToken) {
      setToken(savedToken);
    }
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (e) {
        console.error('[AuthContext] Failed to parse savedUser:', e);
        localStorage.removeItem('currentUser');
      }
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    console.log('[AuthContext] Login attempt:', email);
    
    const result = await loginApi(email, password);
    
    console.log('[AuthContext] Login result:', result);

    if (result.ok && result.data?.data) {
      const userData = {
        userId: result.data.data.user_id || result.data.data.id,
        email: result.data.data.email,
        nickname: result.data.data.nickname,
        profileImageUrl: result.data.data.profile_image
      };
      
      const tokenValue = result.data.data.token;
      
      console.log('[AuthContext] Setting user:', userData);
      console.log('[AuthContext] Setting token:', tokenValue ? tokenValue.substring(0, 20) + '...' : 'null');
      
      setUser(userData);
      setToken(tokenValue);
      
      // localStorage에 저장
      localStorage.setItem('currentUser', JSON.stringify(userData));
      
      // ★★★ 토큰은 authService에서 이미 저장했으므로 확인만 ★★★
      const savedToken = localStorage.getItem('token');
      console.log('[AuthContext] Token in localStorage:', savedToken ? savedToken.substring(0, 20) + '...' : 'null');
    }

    return result;
  };

  const logout = async () => {
    console.log('[AuthContext] Logging out');
    
    await logoutApi();
    
    setUser(null);
    setToken(null);
  };

  const updateUser = (userData) => {
    console.log('[AuthContext] Updating user:', userData);
    
    setUser(userData);
    localStorage.setItem('currentUser', JSON.stringify(userData));
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, updateUser, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};