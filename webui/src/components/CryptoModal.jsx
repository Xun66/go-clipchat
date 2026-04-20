import { t } from '../i18n'
import { CopyIcon, DiceIcon } from './Icons'

export default function CryptoModal({
  open,
  enabled,
  password,
  notice,
  lang,
  onToggleEnabled,
  onPasswordChange,
  onGeneratePassword,
  onCopyPassword,
  onClose,
  onConfirm
}) {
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
          <strong className="text-[var(--ink)]">{t(lang, 'encryptedModalTitle')}</strong>
        </header>
        <div className="grid gap-2 p-2.5">
          <div className="flex items-center justify-between gap-2.5">
            <span className="text-[var(--ink)]">{t(lang, 'enableEncryption')}</span>
            <button
              type="button"
              className={`inline-flex h-[26px] w-11 cursor-pointer items-center rounded-full border p-[2px] transition-colors ${
                enabled
                  ? 'justify-end border-[var(--brand)] bg-[var(--brand)]'
                  : 'justify-start border-[#b7c7e4] bg-[#cfdaf0] dark:border-[#47638b] dark:bg-[#2d425e]'
              }`}
              role="switch"
              aria-checked={enabled}
              aria-label={t(lang, 'enableEncryption')}
              onClick={() => onToggleEnabled(!enabled)}
            >
              <span className="h-5 w-5 rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.2)]" />
            </button>
          </div>

          <label htmlFor="cryptoKeyInput" className="text-xs text-[var(--muted)]">{t(lang, 'encryptionPassword')}</label>
          <div className="flex items-center gap-2">
            <input
              id="cryptoKeyInput"
              type="text"
              className="w-full min-w-0 flex-1 rounded-[10px] border border-[var(--border)] bg-[var(--panel)] px-2.5 py-2 text-[var(--ink)] outline-none transition-shadow focus:border-[var(--brand)] focus:ring-2 focus:ring-[color-mix(in_srgb,var(--brand)_20%,transparent)] disabled:cursor-not-allowed disabled:opacity-65 max-md:text-[16px]"
              value={password}
              disabled={!enabled}
              onChange={(event) => onPasswordChange(event.target.value)}
              placeholder={t(lang, 'encryptionPasswordPlaceholder')}
            />
            <div className="inline-flex items-center gap-1.5">
              <button
                type="button"
                className="inline-flex h-[34px] w-[34px] cursor-pointer items-center justify-center rounded-[10px] border border-[color-mix(in_srgb,var(--brand)_24%,var(--border))] bg-[color-mix(in_srgb,var(--brand)_10%,var(--surface-soft))] text-[var(--brand)] transition hover:-translate-y-0.5 hover:shadow-[0_8px_18px_rgba(31,95,255,0.22)] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:shadow-none"
                aria-label={t(lang, 'generatePasswordAria')}
                onClick={onGeneratePassword}
                disabled={!enabled}
              >
                <DiceIcon className="h-4 w-4" />
              </button>
              <button
                type="button"
                className="inline-flex h-[34px] w-[34px] cursor-pointer items-center justify-center rounded-[10px] border border-[color-mix(in_srgb,var(--brand)_24%,var(--border))] bg-[color-mix(in_srgb,var(--brand)_10%,var(--surface-soft))] text-[var(--brand)] transition hover:-translate-y-0.5 hover:shadow-[0_8px_18px_rgba(31,95,255,0.22)] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:shadow-none"
                aria-label={t(lang, 'copyPasswordAria')}
                onClick={onCopyPassword}
                disabled={!enabled || !String(password || '').trim()}
              >
                <CopyIcon />
              </button>
            </div>
          </div>

          <p className={`m-0 min-h-[18px] text-xs ${notice ? 'text-[var(--danger)]' : 'text-[var(--muted)]'}`}>{notice || ''}</p>
          <p className="m-0 text-[11px] leading-[1.45] text-[var(--muted)]">
            {t(lang, 'encryptionModeHint')}
          </p>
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
