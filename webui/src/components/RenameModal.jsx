import { t } from '../i18n'

export default function RenameModal({ open, value, notice, lang, onChange, onClose, onConfirm }) {
  if (!open) {
    return null
  }

  return (
    <div
      className="fixed inset-0 z-[100] grid place-items-center bg-[rgba(17,24,39,0.5)] p-2.5"
      onClick={onClose}
    >
      <div
        className="grid w-full max-w-[520px] overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--panel)] [grid-template-rows:auto_1fr_auto]"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="border-b border-[var(--border)] px-2.5 py-2">
          <strong className="text-[var(--ink)]">{t(lang, 'renameTitle')}</strong>
        </header>
        <div className="grid gap-2 p-2.5">
          <label htmlFor="renameInput" className="text-xs text-[var(--muted)]">{t(lang, 'renameLabel')}</label>
          <input
            id="renameInput"
            className="w-full rounded-[10px] border border-[var(--border)] bg-[var(--panel)] px-2.5 py-2 text-[var(--ink)] outline-none transition-shadow focus:border-[var(--brand)] focus:ring-2 focus:ring-[color-mix(in_srgb,var(--brand)_20%,transparent)] max-md:text-[16px]"
            value={value}
            maxLength={24}
            onChange={(event) => onChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                onConfirm()
              }
            }}
          />
          <p className={`m-0 min-h-[18px] text-xs ${notice ? 'text-[var(--danger)]' : 'text-[var(--muted)]'}`}>{notice || ''}</p>
        </div>
        <footer className="flex justify-end gap-1.5 border-t border-[var(--border)] px-2.5 py-2">
          <button
            type="button"
            className="inline-flex cursor-pointer items-center justify-center rounded-[10px] border border-[var(--border)] bg-[var(--surface-soft)] px-3 py-2 text-sm text-[var(--ink)] transition-transform duration-150 hover:-translate-y-px disabled:cursor-not-allowed disabled:opacity-60"
            onClick={onClose}
          >
            {t(lang, 'close')}
          </button>
          <button
            type="button"
            className="inline-flex cursor-pointer items-center justify-center rounded-[10px] border border-[var(--brand)] bg-[var(--brand)] px-3 py-2 text-sm text-white transition-transform duration-150 hover:-translate-y-px disabled:cursor-not-allowed disabled:border-[color-mix(in_srgb,var(--brand)_35%,transparent)] disabled:bg-[color-mix(in_srgb,var(--brand)_35%,transparent)] disabled:text-[var(--muted)] dark:text-[#081529]"
            onClick={onConfirm}
          >
            {t(lang, 'confirm')}
          </button>
        </footer>
      </div>
    </div>
  )
}
