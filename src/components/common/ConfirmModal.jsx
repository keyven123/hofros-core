import { useEffect } from 'react'

/**
 * Professional confirmation / message modal for merchant actions.
 */
function ConfirmModal({
  open,
  title,
  description,
  details,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'primary',
  busy = false,
  hideCancel = false,
  onConfirm,
  onClose,
}) {
  useEffect(() => {
    if (!open) return undefined
    function onKeyDown(event) {
      if (event.key === 'Escape' && !busy) onClose?.()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, busy, onClose])

  if (!open) return null

  const isDanger = tone === 'danger'
  const isSuccess = tone === 'success'

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <button
        type="button"
        aria-label="Close dialog"
        className="absolute inset-0 bg-slate-950/45 backdrop-blur-[2px]"
        disabled={busy}
        onClick={() => {
          if (!busy) onClose?.()
        }}
      />

      <div className="relative z-10 w-full max-w-md overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-[0_28px_80px_rgba(15,23,42,0.28)]">
        <div
          className={`px-5 py-4 ${
            isDanger
              ? 'bg-gradient-to-r from-rose-50 to-white'
              : isSuccess
                ? 'bg-gradient-to-r from-emerald-50 to-white'
                : 'bg-gradient-to-r from-[#eff6ff] to-white'
          }`}
        >
          <div className="flex items-start gap-3">
            <span
              className={`mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${
                isDanger
                  ? 'bg-rose-100 text-rose-700'
                  : isSuccess
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-[#2B5AED]/12 text-[#2B5AED]'
              }`}
              aria-hidden="true"
            >
              {isDanger ? '!' : isSuccess ? '✓' : 'i'}
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="text-lg font-black tracking-tight text-[#0f3f73]">{title}</h2>
              {description ? <p className="mt-1 text-sm leading-6 text-slate-600">{description}</p> : null}
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={onClose}
              className="rounded-lg px-2 py-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
              aria-label="Close"
            >
              ✕
            </button>
          </div>
        </div>

        {details ? (
          <div className="border-y border-slate-100 bg-[#f8fbff] px-5 py-4 text-sm text-slate-700">{details}</div>
        ) : null}

        <div className="flex flex-col-reverse gap-2 px-5 py-4 sm:flex-row sm:justify-end">
          {!hideCancel ? (
            <button
              type="button"
              disabled={busy}
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
            >
              {cancelLabel}
            </button>
          ) : null}
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className={`rounded-xl px-4 py-2.5 text-sm font-black text-white disabled:opacity-60 ${
              isDanger
                ? 'bg-rose-600 hover:bg-rose-700'
                : isSuccess
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-[#2B5AED] hover:brightness-105'
            }`}
          >
            {busy ? 'Please wait…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

export default ConfirmModal
