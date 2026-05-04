import { Link, useNavigate } from 'react-router-dom'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { getDefaultRedirectPath, useAuth } from '@/context/AuthContext'

type UserProfileTypes = {
  isOptionEnabled?: boolean
}

const getDashboardPath = (role?: string) => getDefaultRedirectPath(role)

const getProfilePath = (role?: string) => {
  return role === 'student' ? '/profile' : getDashboardPath(role)
}

const UserProfileIcon = ({ isOptionEnabled = true }: UserProfileTypes) => {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    signOut()
    navigate('/login')
  }

  if (!user) {
    return null
  }

  if (isOptionEnabled === false) {
    return (
      <img
        src={user.image ?? '/logo.png'}
        className="rounded-full object-center"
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
          src={user.image ?? '/logo.png'}
          className="rounded-full object-center cursor-pointer"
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
        <DropdownMenuItem variant="destructive" onClick={handleLogout}>
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default UserProfileIcon
