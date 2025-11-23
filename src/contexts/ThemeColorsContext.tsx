'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'

interface ThemeColors {
  primaryColor: string
  secondaryColor: string
}

const ThemeContext = createContext<ThemeColors>({
  primaryColor: '#3B82F6',
  secondaryColor: '#1F2937',
})

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [colors, setColors] = useState<ThemeColors>({
    primaryColor: '#3B82F6',
    secondaryColor: '#1F2937',
  })

  useEffect(() => {
    // Fetch theme colors from API
    fetch('/api/admin/company-settings')
      .then(res => res.json())
      .then(result => {
        if (result.success && result.data) {
          setColors({
            primaryColor: result.data.primary_color || '#3B82F6',
            secondaryColor: result.data.secondary_color || '#1F2937',
          })
        }
      })
      .catch(console.error)
  }, [])

  return (
    <ThemeContext.Provider value={colors}>
      {children}
    </ThemeContext.Provider>
  )
}

export const useTheme = () => useContext(ThemeContext)
