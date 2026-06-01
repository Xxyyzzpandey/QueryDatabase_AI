"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    async function checkActiveSession() {
      try {
        const token = localStorage.getItem('auth_token');
        
        if (!token) {
          setUser(null);
          setIsLoading(false);
          return;
        }

        const response = await fetch('/api/auth/profile', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.ok) {
          const userData = await response.json();
          setUser(userData); 
        } else {
          localStorage.removeItem('auth_token');
          setUser(null);
        }
      } catch (err) {
        console.error("Auth hydration sequence fault:", err);
      } finally {
        setIsLoading(false);
      }
    }

    checkActiveSession();
  }, []);

  const login = (token, userData) => {
    localStorage.setItem('auth_token', token);
    setUser(userData);
    router.push('/dashboard');
  };

  const logout = () => {
    localStorage.removeItem('auth_token');
    setUser(null);
    router.push('/');
  };

  return (
    <AuthContext.Provider value={{ user, isSignedIn: !!user, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);