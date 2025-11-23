'use client';

import { ReactNode } from 'react';
import Head from 'next/head';
import { useTheme, ThemeProvider } from '@/contexts/ThemeContext';

const StyleInjector = () => {
  const { theme } = useTheme();

  const cssVariables = `
    :root {
      --color-primary: ${theme.primaryColor};
      --color-secondary: ${theme.secondaryColor};
      --font-header: ${theme.headerFont};
      --font-body: ${theme.bodyFont};
    }
  `;

  return (
    <Head>
      <link rel="icon" href={theme.favicon} />
      <style>{cssVariables}</style>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      {theme.headerFont.includes('Google') && <link href={`https://fonts.googleapis.com/css2?family=${theme.headerFont.split("'")[1].replace(' ', '+')}:wght@400;700&display=swap`} rel="stylesheet" />}
      {theme.bodyFont.includes('Google') && <link href={`https://fonts.googleapis.com/css2?family=${theme.bodyFont.split("'")[1].replace(' ', '+')}:wght@400;700&display=swap`} rel="stylesheet" />}
    </Head>
  );
};

const ThemedBody = ({ children, className }: { children: ReactNode, className?: string }) => {
    const { theme } = useTheme();
    return (
        <div className={className} style={{ 
            fontFamily: theme.bodyFont,
        }}>
            {children}
        </div>
    )
}

export const ThemedLayout = ({ children }: { children: ReactNode }) => {
  return (
    <ThemeProvider>
      <StyleInjector />
      <ThemedBody>
        {children}
      </ThemedBody>
    </ThemeProvider>
  );
};;

