"use client"

import { useEffect, useState } from "react"
import { Toaster as Sonner, ToasterProps } from "sonner"

const Toaster = ({ ...props }: ToasterProps) => {
  const [theme, setTheme] = useState<ToasterProps["theme"]>("system")

  useEffect(() => {
    const root = document.documentElement
    if (root.classList.contains("dark")) {
      setTheme("dark")
      return
    }

    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches
    setTheme(prefersDark ? "dark" : "light")
  }, [])

  return (
    <Sonner
      theme={theme}
      className="toaster group"
      style={
        {
          "--normal-bg": "#FFFFFF",
          "--normal-text": "#111827",
          "--normal-border": "#E5E7EB",
          "--success-bg": "#F0FDF4",
          "--success-text": "#166534",
          "--error-bg": "#FEF2F2",
          "--error-text": "#DC2626",
          "--warning-bg": "#FFFBEB",
          "--warning-text": "#D97706",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast:
            "group toast group-[.toaster]:bg-white group-[.toaster]:text-gray-900 group-[.toaster]:border-gray-200 group-[.toaster]:shadow-lg rounded-lg",
          description: "group-[.toast]:text-gray-600",
          actionButton:
            "group-[.toast]:bg-purple-600 group-[.toast]:text-white group-[.toast]:rounded-md hover:group-[.toast]:bg-purple-700 transition-colors duration-200",
          cancelButton:
            "group-[.toast]:bg-gray-200 group-[.toast]:text-gray-900 group-[.toast]:rounded-md hover:group-[.toast]:bg-gray-300 transition-colors duration-200",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }