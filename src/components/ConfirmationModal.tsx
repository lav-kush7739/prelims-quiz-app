import { useEffect } from 'react'

interface Props {
  open: boolean
  title: string
  message: string
  confirmLabel: string
  cancelLabel?: string
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmationModal({
  open,
  title,
  message,
  confirmLabel,
  cancelLabel = 'No',
  onConfirm,
  onCancel,
}: Props) {
  useEffect(() => {
    if (!open) return

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') onCancel()
    }

    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [open, onCancel])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/70 px-5 backdrop-blur-sm"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCancel()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirmation-modal-title"
        className="w-full max-w-md rounded-xl border border-line bg-ink p-6 shadow-2xl"
      >
        <h2 id="confirmation-modal-title" className="text-xl font-bold text-zinc-100">{title}</h2>
        <p className="mt-2 leading-6 text-muted">{message}</p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-line bg-surface px-4 py-2.5 font-bold text-zinc-300 hover:border-interactive"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-xl bg-brand px-4 py-2.5 font-bold text-zinc-950 hover:bg-[#F0B64C]"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
