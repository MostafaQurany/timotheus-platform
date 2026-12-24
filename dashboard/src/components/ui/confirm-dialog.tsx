import { useEffect, useId, useRef } from 'react'

import { Button } from './button'

/** Asks before an action that people see or that cannot be undone. */
export function ConfirmDialog({ title, message, confirmLabel, cancelLabel, danger = false, busy = false, onConfirm, onCancel }: {
  title: string
  message: string
  confirmLabel: string
  cancelLabel: string
  danger?: boolean
  busy?: boolean
  onConfirm: () => void
  onCancel: () => void
}) {
  const id = useId()
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null
    box.current?.querySelector('button')?.focus()
    return () => opener?.focus?.()
  }, [])
  return (
    <div className="events-modal-backdrop">
      <div
        ref={box}
        className="confirm-dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-message`}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && !busy) onCancel()
          if (event.key !== 'Tab') return
          // Two buttons only, so Tab in either direction moves to the other one.
          event.preventDefault()
          const buttons = [...box.current!.querySelectorAll('button')]
          buttons.find((button) => button !== document.activeElement)?.focus()
        }}
      >
        <h3 id={`${id}-title`} dir="auto">{title}</h3>
        <p id={`${id}-message`}>{message}</p>
        <div className="confirm-actions">
          <Button type="button" variant="secondary" disabled={busy} onClick={onCancel}>{cancelLabel}</Button>
          <Button type="button" className={danger ? 'button--danger' : ''} disabled={busy} onClick={onConfirm}>{confirmLabel}</Button>
        </div>
      </div>
    </div>
  )
}
