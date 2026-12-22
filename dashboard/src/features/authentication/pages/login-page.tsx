import { useMemo, useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import type { z } from 'zod'

import { Button } from '../../../components/ui/button'
import { Card } from '../../../components/ui/card'
import { useLocale } from '../../../i18n/use-locale'
import { createLoginSchema } from '../schemas/login.schema'
import { useAdminAuth } from '../use-admin-auth'

export function LoginPage() {
  const { direction, messages } = useLocale()
  const { signIn, status } = useAdminAuth()
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const schema = useMemo(
    () => createLoginSchema(messages),
    [messages],
  )
  type LoginForm = z.infer<typeof schema>
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({ resolver: zodResolver(schema) })

  if (status === 'authenticated') {
    return <Navigate to="/" replace />
  }

  const onSubmit = async (values: LoginForm) => {
    try {
      await signIn(values)
      navigate('/', { replace: true })
    } catch {
      toast.error(messages.loginFailed)
    }
  }

  return (
    <main className="auth-page" dir={direction}>
      <Card className="auth-card">
        <Link className="auth-brand" to="/">
          {messages.brandName}
        </Link>
        <p className="setup-eyebrow">{messages.loginTitle}</p>
        <h1 className="auth-title">{messages.loginTitle}</h1>
        <p className="auth-description">{messages.loginDescription}</p>

        <form className="auth-form" onSubmit={handleSubmit(onSubmit)} noValidate>
          <label className="form-field">
            <span>{messages.emailLabel}</span>
            <input
              type="email"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              {...register('email')}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'email-error' : undefined}
            />
            {errors.email && (
              <span className="field-error" id="email-error">
                {errors.email.message}
              </span>
            )}
          </label>

          <label className="form-field">
            <span>{messages.passwordLabel}</span>
            <div className="password-field">
              <input
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                {...register('password')}
                aria-invalid={Boolean(errors.password)}
                aria-describedby={
                  errors.password ? 'password-error' : undefined
                }
              />
              <button
                className="password-toggle"
                type="button"
                aria-label={
                  showPassword ? messages.hidePassword : messages.showPassword
                }
                onClick={() => setShowPassword((shown) => !shown)}
              >
                {showPassword ? (
                  <EyeOff aria-hidden="true" size={18} />
                ) : (
                  <Eye aria-hidden="true" size={18} />
                )}
              </button>
            </div>
            {errors.password && (
              <span className="field-error" id="password-error">
                {errors.password.message}
              </span>
            )}
          </label>

          <Link className="forgot-link" to="/forgot-password">
            {messages.forgotPassword}
          </Link>

          <Button className="auth-submit" type="submit" disabled={isSubmitting}>
            {isSubmitting ? messages.sessionChecking : messages.loginAction}
          </Button>
        </form>
      </Card>
    </main>
  )
}
