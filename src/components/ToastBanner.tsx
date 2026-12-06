import { CheckCircle2, Rocket, X } from 'lucide-react'

export interface ToastNotice {
  id: number
  title: string
  detail?: string
  actionLabel?: string
  onAction?: () => void
}

interface ToastBannerProps {
  toast: ToastNotice | null
  onDismiss: () => void
}

export function ToastBanner({ toast, onDismiss }: ToastBannerProps) {
  if (!toast) return null

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-4 right-4 z-[60] max-w-sm w-[calc(100vw-2rem)] rounded-2xl p-4 border shadow-2xl backdrop-blur-md space-y-2.5"
      style={{
        background: 'color-mix(in srgb, var(--bg-surface) 94%, var(--success-solid) 6%)',
        borderColor: 'var(--success-border)',
        boxShadow: 'var(--shadow-card)',
      }}
    >
      <div className="flex items-start justify-between gap-2.5">
        <div className="flex items-start gap-2.5 min-w-0">
          <span
            className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5"
            style={{ background: 'var(--success-solid)', color: 'var(--success-ink)' }}
          >
            <CheckCircle2 className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <div className="text-xs font-extrabold leading-snug" style={{ color: 'var(--success)' }}>
              {toast.title}
            </div>
            {toast.detail && (
              <p className="text-[11px] mt-0.5 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {toast.detail}
              </p>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          className="p-1 rounded-lg hover:opacity-80 cursor-pointer shrink-0"
          style={{ color: 'var(--text-muted)' }}
          aria-label="Fechar aviso"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {toast.actionLabel && toast.onAction && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => {
              toast.onAction?.()
              onDismiss()
            }}
            className="sk-btn-primary text-[11px] py-1.5 px-3"
          >
            <Rocket className="w-3.5 h-3.5" />
            {toast.actionLabel}
          </button>
        </div>
      )}
    </div>
  )
}
