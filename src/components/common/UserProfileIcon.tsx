import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { getDefaultRedirectPath, useAuth } from '@/context/AuthContext'

type UserProfileTypes = {
  isOptionEnabled?: boolean
}

const getDashboardPath = (role?: string) => getDefaultRedirectPath(role)

const getProfilePath = (role?: string) => {
  return role === 'student' ? '/profile' : getDashboardPath(role)
}

const UserProfileIcon = ({ isOptionEnabled = true }: UserProfileTypes) => {
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    signOut()
    navigate('/login')
  }

  if (!user) {
    return null
  }

  const getAvatarUrl = () => {
    const pic = user.image || (user as any).profile_picture_url || (user as any).profilePictureUrl;
    if (!pic) return '/logo.png';
    if (pic.startsWith('http')) return pic;
    const apiBaseUrl = (import.meta as any)?.env?.VITE_API_URL || 'http://localhost:8001/api';
    const baseUrl = apiBaseUrl.replace(/\/api\/?$/, '');
    return `${baseUrl}${pic}`;
  }

  if (isOptionEnabled === false) {
    return (
      <img
        src={getAvatarUrl()}
        className="rounded-full object-center object-cover"
        height={42}
        width={42}
        alt="user image"
      />
    )
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <img
          src={getAvatarUrl()}
          className="rounded-full object-center object-cover cursor-pointer hover:opacity-85 transition-opacity"
          height={42}
          width={42}
          alt="user image"
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem asChild>
          <Link to={getDashboardPath(user?.role)}>Dashboard</Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link to={getProfilePath(user?.role)}>Profile</Link>
        </DropdownMenuItem>
        <DropdownMenuItem variant="destructive" onClick={() => setIsConfirmOpen(true)}>
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>

      <Dialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Confirm Sign Out</DialogTitle>
            <DialogDescription>
              Are you sure you want to sign out? You will be redirected to the login screen.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4 gap-2">
            <Button variant="outline" onClick={() => setIsConfirmOpen(false)}>
              Cancel
            </Button>
            <Button variant="default" onClick={handleLogout}>
              Sign out
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DropdownMenu>
  )
}

export default UserProfileIcon
