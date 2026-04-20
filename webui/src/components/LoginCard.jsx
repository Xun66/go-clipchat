import { CHANNEL_CODE_LENGTH, MAX_NICKNAME_CHARS } from '../constants'
import { t } from '../i18n'

const inputClass = 'w-full rounded-[10px] border border-[var(--border)] bg-[var(--panel)] px-2.5 py-2 text-[var(--ink)] outline-none transition-shadow focus:border-[var(--brand)] focus:ring-2 focus:ring-[color-mix(in_srgb,var(--brand)_20%,transparent)] max-md:text-[16px]'

export default function LoginCard({
  channel,
  nickname,
  notice,
  lang,
  isSubmitting = false,
  onChannelChange,
  onNicknameChange,
  onEnter
}) {
  return (
    <section className="flex min-h-[clamp(220px,42dvh,460px)] flex-[0_1_auto] items-center justify-center">
      <div className="grid w-full max-w-[460px] gap-3 rounded-[14px] border border-[var(--border)] bg-[var(--panel)] p-6 shadow-[0_14px_34px_rgba(23,43,77,0.12)] max-md:p-5">
        <h1 className="m-0 text-2xl text-[var(--ink)]">{t(lang, 'loginTitle')}</h1>
        <p className="m-0 text-[13px] leading-[1.45] text-[var(--muted)]">{t(lang, 'loginHint')}</p>

        <label htmlFor="channelInput" className="text-xs text-[var(--muted)]">{t(lang, 'channelCodeLabel')}</label>
        <input
          id="channelInput"
          className={`${inputClass} text-center text-[34px] font-bold tracking-[0.3em] [padding-left:calc(10px+0.3em)]`}
          value={channel}
          maxLength={CHANNEL_CODE_LENGTH}
          onChange={(event) => onChannelChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              onEnter()
            }
          }}
        />

        <label htmlFor="nicknameInput" className="text-xs text-[var(--muted)]">{t(lang, 'nicknameLabel')}</label>
        <input
          id="nicknameInput"
          className={inputClass}
          value={nickname}
          maxLength={MAX_NICKNAME_CHARS}
          onChange={(event) => onNicknameChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              onEnter()
            }
          }}
        />

        <button
          type="button"
          className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-[var(--brand)] bg-[var(--brand)] px-3 py-2 text-sm text-white transition-transform duration-150 hover:-translate-y-px disabled:cursor-not-allowed disabled:border-[color-mix(in_srgb,var(--brand)_35%,transparent)] disabled:bg-[color-mix(in_srgb,var(--brand)_35%,transparent)] disabled:text-[var(--muted)] disabled:transform-none dark:text-[#081529]"
          onClick={onEnter}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <span
              aria-hidden="true"
              className="h-[14px] w-[14px] animate-[spin_0.75s_linear_infinite] rounded-full border-2 border-white/60 border-t-white dark:border-[#081529]/30 dark:border-t-[#081529]"
            />
          ) : null}
          <span>{t(lang, 'joinRoom')}</span>
        </button>

        <p className={`m-0 min-h-[18px] text-xs ${notice.isError ? 'text-[var(--danger)]' : 'text-[var(--muted)]'}`}>
          {notice.text}
        </p>
      </div>
    </section>
  )
}
