import { t } from '../i18n'
import { FileIcon, LockIcon } from './Icons'

export default function Composer({
  text,
  textUnitCount,
  textLimit,
  textCounterMode,
  overTextLimit,
  canSend,
  cryptoEnabled,
  lang,
  onTextChange,
  onSendText,
  onPickFile,
  onOpenCrypto,
  onFileChange
}) {
  return (
    <div className="grid gap-2 border-t border-[var(--border)] p-4 max-md:p-3">
      <textarea
        className="min-h-[92px] resize-y rounded-[10px] border border-[var(--border)] bg-[var(--panel)] px-2.5 py-2 text-[13px] leading-[1.42] text-[var(--ink)] outline-none transition-shadow focus:border-[var(--brand)] focus:ring-2 focus:ring-[color-mix(in_srgb,var(--brand)_20%,transparent)] max-md:text-[16px]"
        value={text}
        placeholder={t(lang, 'messagePlaceholder')}
        onChange={(event) => onTextChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && !event.ctrlKey && !event.shiftKey && !event.metaKey && !event.altKey) {
            event.preventDefault()
            onSendText()
          }
        }}
      />

      <div className="flex items-center justify-between gap-2 max-md:flex-wrap">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[color-mix(in_srgb,var(--brand)_14%,var(--border))] bg-[color-mix(in_srgb,var(--brand)_4%,var(--surface-soft))] text-[var(--brand)] transition hover:-translate-y-0.5 hover:shadow-[0_8px_18px_rgba(31,95,255,0.14)]"
            title={t(lang, 'sendFile')}
            onClick={onPickFile}
          >
            <FileIcon />
          </button>
          <button
            type="button"
            className={`inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border transition hover:-translate-y-0.5 hover:shadow-[0_8px_18px_rgba(31,95,255,0.22)] ${
              cryptoEnabled
                ? 'border-[var(--brand)] bg-[var(--brand)] text-white dark:text-[#081529]'
                : 'border-[color-mix(in_srgb,var(--brand)_14%,var(--border))] bg-[color-mix(in_srgb,var(--brand)_4%,var(--surface-soft))] text-[var(--brand)]'
            }`}
            title={t(lang, 'encryptedCommunication')}
            onClick={onOpenCrypto}
          >
            <LockIcon />
          </button>
          <input type="file" className="hidden" id="fileInput" onChange={onFileChange} />
        </div>

        <div className="ml-auto inline-flex items-end gap-2.5 max-md:w-full max-md:justify-between">
          <div className="grid justify-items-end gap-1 max-md:justify-items-start">
            <p className={`m-0 text-xs leading-[1.15] ${overTextLimit ? 'text-[var(--danger)]' : 'text-[var(--muted)]'}`}>
              {textUnitCount.toLocaleString()}/{textLimit.toLocaleString()}{textCounterMode === 'bytes' ? ' bytes' : ''}
            </p>
            <span className="whitespace-nowrap text-xs text-[var(--muted)]">{t(lang, 'sendHint')}</span>
          </div>
          <button
            type="button"
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-[var(--brand)] bg-[var(--brand)] px-3 py-2 text-sm text-white transition-transform duration-150 hover:-translate-y-px disabled:cursor-not-allowed disabled:border-[color-mix(in_srgb,var(--brand)_35%,transparent)] disabled:bg-[color-mix(in_srgb,var(--brand)_35%,transparent)] disabled:text-[var(--muted)] disabled:transform-none dark:text-[#081529]"
            disabled={!canSend}
            onClick={onSendText}
          >
            {t(lang, 'send')}
          </button>
        </div>
      </div>
    </div>
  )
}
