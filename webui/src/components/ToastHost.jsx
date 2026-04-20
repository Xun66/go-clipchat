export default function ToastHost({ toasts }) {
  return (
    <div
      className="pointer-events-none fixed left-1/2 top-[72px] z-[300] grid w-[min(420px,calc(100vw-24px))] -translate-x-1/2 gap-2 max-md:top-[62px]"
      aria-live="polite"
      aria-atomic="true"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`rounded-[10px] border bg-[var(--panel)] px-2.5 py-[9px] text-[13px] shadow-[0_12px_24px_rgba(17,24,39,0.16)] ${
            toast.type === 'success'
              ? 'border-[#8ec9a5] text-[var(--ink)]'
              : toast.type === 'error'
                ? 'border-[#dc9cab] text-[var(--danger)]'
                : 'border-[#bfd0ef] text-[var(--ink)]'
          }`}
        >
          {toast.text}
        </div>
      ))}
    </div>
  )
}
