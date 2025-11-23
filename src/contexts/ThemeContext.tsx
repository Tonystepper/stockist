'use client';

import { createContext, useContext, useState, ReactNode } from 'react';

interface Theme {
  logo: string;
  primaryColor: string;
  secondaryColor: string;
  headerFont: string;
  bodyFont: string;
  favicon: string;
}

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

const defaultTheme: Theme = {
  logo: '/logo.png',
  primaryColor: '#1E40AF', // blue-800
  secondaryColor: '#D97706', // amber-600
  headerFont: "'Inter', sans-serif",
  bodyFont: "'Inter', sans-serif",
  favicon: '/favicon.ico',
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const [theme, setTheme] = useState<Theme>(defaultTheme);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};