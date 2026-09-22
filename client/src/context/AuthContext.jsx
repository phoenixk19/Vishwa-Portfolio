import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);

const getStoredToken = () => {
  try {
    return localStorage.getItem('adminToken');
  } catch {
    return null;
  }
};

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => getStoredToken());
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const verify = async () => {
      if (!token) { setChecking(false); return; }
      try {
        await axios.get('/api/auth/verify', { headers: { Authorization: `Bearer ${token}` } });
        setIsAuthenticated(true);
      } catch {
        localStorage.removeItem('adminToken');
        localStorage.removeItem('adminUsername');
        setToken(null);
        setIsAuthenticated(false);
      } finally {
        setChecking(false);
      }
    };
    verify();
  }, [token]);

  const login = async (username, password) => {
    const res = await axios.post('/api/auth/login', { username, password });
    const { token: newToken } = res.data;
    localStorage.setItem('adminToken', newToken);
    localStorage.setItem('adminUsername', res.data.username || username);
    setToken(newToken);
    setIsAuthenticated(true);
    return true;
  };

  const logout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUsername');
    setToken(null);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider value={{ token, isAuthenticated, checking, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
