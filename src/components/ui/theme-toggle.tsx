import { useEffect } from 'react'

export const ThemeToggle = () => {
  useEffect(() => {
    document.documentElement.classList.remove('dark')
    localStorage.setItem('theme', 'light')
  }, [])

  return null
}