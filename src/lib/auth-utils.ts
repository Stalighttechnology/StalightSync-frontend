type StoredUser = {
  id?: string | number
  role?: string
  [key: string]: unknown
}

export async function getAuthenticatedUser(): Promise<StoredUser | null> {
  if (typeof window === 'undefined') {
    return null
  }

  const rawUser = localStorage.getItem('user_data')
  if (!rawUser) {
    return null
  }

  try {
    return JSON.parse(rawUser) as StoredUser
  } catch (error) {
    console.error('User data parsing failed:', error)
    return null
  }
}

export async function requireAdmin() {
  const user = await getAuthenticatedUser()
  if (!user) {
    throw new Error('Unauthorized')
  }
  if (user.role !== 'admin') {
    throw new Error('Forbidden')
  }
  return user
}

export async function requireAdminOrBatchAdmin() {
  const user = await getAuthenticatedUser()
  if (!user) {
    throw new Error('Unauthorized')
  }
  if (user.role !== 'admin' && user.role !== 'batch_admin') {
    throw new Error('Forbidden')
  }
  return user
}
