import { AlertCircle, RefreshCw } from 'lucide-react'

import { getApiErrorDetail } from '../../i18n/api-errors'
import type { AppMessages } from '../../i18n/messages'
import { Button } from '../ui/button'

export function LoadingState({ label }: { label: string }) {
  return (
    <div className="loading-state" role="status" aria-live="polite">
      <span className="loading-spinner" aria-hidden="true" />
      {label}
    </div>
  )
}

export function ErrorState({
  messages,
  error,
  onRetry,
}: {
  messages: AppMessages
  error?: unknown
  onRetry: () => void
}) {
  const detail = getApiErrorDetail(error)
  return (
    <div className="query-error" role="alert">
      <AlertCircle aria-hidden="true" size={20} />
      <strong>{messages.loadingFailed}</strong>
      {detail && <p>{detail}</p>}
      <Button type="button" variant="secondary" onClick={onRetry}>
        <RefreshCw aria-hidden="true" size={15} />
        {messages.retry}
      </Button>
    </div>
  )
}

export function EmptyState({
  title,
  description,
}: {
  title: string
  description?: string
}) {
  return (
    <div className="empty-state" role="status">
      <span className="empty-state-mark" aria-hidden="true" />
      <strong>{title}</strong>
      {description && <p>{description}</p>}
    </div>
  )
}
