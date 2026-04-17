import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);

const API = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('mirage_token'));
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('mirage_user')); } catch { return null; }
  });

  const login = async (username, password) => {
    const res = await API.post('/auth/login', { username, password });
    const { token: t, user: u } = res.data;
    setToken(t);
    setUser(u);
    localStorage.setItem('mirage_token', t);
    localStorage.setItem('mirage_user', JSON.stringify(u));
    return u;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('mirage_token');
    localStorage.removeItem('mirage_user');
  };

  // Attach token to all requests
  useEffect(() => {
    const interceptor = API.interceptors.request.use((config) => {
      if (token) config.headers.Authorization = `Bearer ${token}`;
      return config;
    });
    return () => API.interceptors.request.eject(interceptor);
  }, [token]);

  return (
    <AuthContext.Provider value={{ token, user, login, logout, API }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() { return useContext(AuthContext); }
export { API };
