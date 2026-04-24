import { useEffect, useState } from 'react'
import { Moon, Sun } from 'lucide-react'

export const ThemeToggle = () => {
  const [theme, setTheme] = useState<'light' | 'dark'>('light')

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme')
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    const initialTheme = (savedTheme === 'dark' || (!savedTheme && prefersDark)) ? 'dark' : 'light'
    document.documentElement.classList.toggle('dark', initialTheme === 'dark')
    setTheme(initialTheme)
  }, [])

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light'
    document.documentElement.classList.toggle('dark', nextTheme === 'dark')
    localStorage.setItem('theme', nextTheme)
    setTheme(nextTheme)
  }

  return (
    <button
      onClick={toggleTheme}
      className="p-2 rounded-md bg-white border border-gray-200 hover:shadow-md hover:scale-[1.02] transition-all duration-200"
      aria-label="Toggle theme"
    >
      {theme === 'light' ? (
        <Moon className="h-5 w-5 text-gray-500" />
      ) : (
        <Sun className="h-5 w-5 text-gray-500" />
      )}
    </button>
  )
}