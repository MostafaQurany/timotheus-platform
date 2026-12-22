import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react'

import { authApi } from './api/auth.api'
import { AdminAuthContext } from './auth-context'
import { clearTokens, getAccessToken, saveTokens } from './session'
import type { AdminIdentity } from './types'

export function AdminAuthProvider({ children }: PropsWithChildren) {
  const [admin, setAdmin] = useState<AdminIdentity | null>(null)
  const [status, setStatus] = useState<
    'checking' | 'authenticated' | 'unauthenticated' | 'error'
  >('checking')
  const [sessionError, setSessionError] = useState<unknown>(null)

  const restoreSession = useCallback(async () => {
    if (!getAccessToken()) {
      setAdmin(null)
      setSessionError(null)
      setStatus('unauthenticated')
      return
    }

    setStatus('checking')
    try {
      setAdmin(await authApi.me())
      setSessionError(null)
      setStatus('authenticated')
    } catch (error) {
      setAdmin(null)
      if (getAccessToken()) {
        setSessionError(error)
        setStatus('error')
      } else {
        setSessionError(null)
        setStatus('unauthenticated')
      }
    }
  }, [])

  useEffect(() => {
    const handleExpiredSession = () => {
      setAdmin(null)
      setSessionError(null)
      setStatus('unauthenticated')
    }

    window.addEventListener('admin:session-expired', handleExpiredSession)
    void restoreSession()

    return () => {
      window.removeEventListener('admin:session-expired', handleExpiredSession)
    }
  }, [restoreSession])

  const signIn = useCallback(
    async (credentials: { email: string; password: string }) => {
      const payload = await authApi.login(credentials)
      saveTokens(payload.tokens)
      setAdmin(payload.user)
      setSessionError(null)
      setStatus('authenticated')
    },
    [],
  )

  const signOut = useCallback(async () => {
    let remoteLogoutSucceeded = true
    try {
      if (getAccessToken()) {
        await authApi.logout()
      }
    } catch {
      remoteLogoutSucceeded = false
    } finally {
      clearTokens()
      setAdmin(null)
      setSessionError(null)
      setStatus('unauthenticated')
    }
    return remoteLogoutSucceeded
  }, [])

  const value = useMemo(
    () => ({
      admin,
      status,
      sessionError,
      signIn,
      signOut,
      restoreSession,
    }),
    [admin, restoreSession, sessionError, signIn, signOut, status],
  )

  return (
    <AdminAuthContext.Provider value={value}>
      {children}
    </AdminAuthContext.Provider>
  )
}
