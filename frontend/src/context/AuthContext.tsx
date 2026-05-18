import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { authService } from '../services/api';
import type { Prof, AuthResponse } from '../types';

interface AuthContextType {
  prof: Prof | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [prof, setProf] = useState<Prof | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));

  useEffect(() => {
    const storedProf = localStorage.getItem('prof');
    if (storedProf && token) {
      setProf(JSON.parse(storedProf));
    }
  }, [token]);

  const login = async (email: string, password: string) => {
    const response: AuthResponse = (await authService.login(email, password)).data;
    localStorage.setItem('token', response.token);
    localStorage.setItem('prof', JSON.stringify(response.prof));
    setToken(response.token);
    setProf(response.prof);
  };

  const register = async (name: string, email: string, password: string) => {
    const response: AuthResponse = (await authService.register(name, email, password)).data;
    localStorage.setItem('token', response.token);
    localStorage.setItem('prof', JSON.stringify(response.prof));
    setToken(response.token);
    setProf(response.prof);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('prof');
    setToken(null);
    setProf(null);
  };

  return (
    <AuthContext.Provider value={{ prof, token, login, register, logout, isAuthenticated: !!token }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};