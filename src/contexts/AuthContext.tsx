'use client'

import { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { CurrentUser, UserRole, rolesPermissions } from '@/types';

interface AuthContextType {
  currentUser: CurrentUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (user: CurrentUser) => void;
  loginWithCredentials: (email: string, password: string) => Promise<{ success: boolean; error?: string; user?: CurrentUser }>;
  logout: () => void;
  switchUser: (role: UserRole) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load user from localStorage on mount
  useEffect(() => {
    const checkSavedSession = () => {
      try {
        const savedUser = localStorage.getItem('currentUser');
        const savedToken = localStorage.getItem('authToken');
        if (savedUser && savedToken) {
          const user = JSON.parse(savedUser);
          setCurrentUser(user);
        }
      } catch (error) {
        console.error('Error loading saved session:', error);
        localStorage.removeItem('currentUser');
        localStorage.removeItem('authToken');
      }
      setIsLoading(false);
    };

    checkSavedSession();
  }, []);

  const login = (user: CurrentUser) => {
    setCurrentUser(user);
    localStorage.setItem('currentUser', JSON.stringify(user));
  };

  const logout = async () => {
    try {
      setCurrentUser(null);
      localStorage.removeItem('currentUser');
      localStorage.removeItem('authToken');
    } catch (error) {
      console.error('Error signing out:', error);
      setCurrentUser(null);
      localStorage.removeItem('currentUser');
      localStorage.removeItem('authToken');
    }
  };

  const loginWithCredentials = async (email: string, password: string): Promise<{ success: boolean; error?: string; user?: CurrentUser }> => {
    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        return { success: false, error: data.error || 'Login failed' };
      }

      if (data.success && data.user) {
        const user: CurrentUser = {
          id: data.user.id,
          name: data.user.name,
          email: data.user.email,
          role: data.user.role as UserRole,
          permissions: data.user.permissions || rolesPermissions[data.user.role as UserRole] || rolesPermissions['Distributor User']
        };
        
        // Store JWT token if provided
        if (data.user.token) {
          localStorage.setItem('authToken', data.user.token);
        }
        
        setCurrentUser(user);
        localStorage.setItem('currentUser', JSON.stringify(user));
        return { success: true, user };
      }

      return { success: false, error: 'Login failed' };
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, error: 'An unexpected error occurred' };
    }
  };

  const switchUser = async (role: UserRole) => {
    // This is for demo/testing purposes only - in production, role changes should go through proper workflows
    if (currentUser?.role === 'Admin') {
      try {
        // Update current user state (in-memory only for demo)
        const updatedUser = {
          ...currentUser,
          role,
          permissions: rolesPermissions[role],
        };
        setCurrentUser(updatedUser);
      } catch (error) {
        console.error('Error in switchUser:', error);
      }
    }
  };

  const isAuthenticated = !!currentUser;

  return (
    <AuthContext.Provider value={{ 
      currentUser, 
      isAuthenticated,
      isLoading,
      login,
      loginWithCredentials,
      logout,
      switchUser 
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
