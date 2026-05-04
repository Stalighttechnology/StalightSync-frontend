'use client'

import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/context/AuthContext'

export function SignOutButton({ className = "", ...props }: any) {
  const navigate = useNavigate()
  const { signOut } = useAuth()

  const handleLogout = async () => {
    signOut()
    navigate('/login')
  }

  return (
    <Button
      onClick={handleLogout}
      variant="default"
      className={className}
      {...props}
    >
      Sign out
    </Button>
  )
}
