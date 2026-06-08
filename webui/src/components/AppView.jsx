import { ADS_SHELL_MAX_WIDTH, DEFAULT_SHELL_MAX_WIDTH, GOOGLE_ADS_LEFT_SLOT, GOOGLE_ADS_RIGHT_SLOT } from '../config/ads'
import ChatLayout from './ChatLayout'
import CryptoModal from './CryptoModal'
import DecryptModal from './DecryptModal'
import Footer from './Footer'
import GoogleAdRail from './GoogleAdRail'
import LoginCard from './LoginCard'
import RenameModal from './RenameModal'
import ToastHost from './ToastHost'
import TopBar from './TopBar'
import { t } from '../i18n'

export default function AppView({
  containerRef,
  lang,
  theme,
  menuOpen,
  homeHref,
  onToggleMenu,
  onSelectLang,
  onSelectTheme,
  mainHeight,
  showAdRails,
  screen,
  isRoomEntryRoute,
  joining,
  roomJoinCode,
  loginNotice,
  canRetryJoin,
  onRetryJoin,
  onGoHome,
  channelInput,
  nicknameInput,
  onLoginChannelChange,
  onLoginNicknameChange,
  onLoginEnter,
  session,
  members,
  clientCount,
  nowMs,
  messages,
  textInput,
  textUnitCount,
  textLimit,
  textCounterMode,
  overTextLimit,
  canSend,
  reconnecting,
  reconnectAttempt,
  cryptoEnabled,
  dragActive,
  resolveName,
  inviteLink,
  onCopyRoomCode,
  onLeave,
  onEditSelf,
  onCopyInviteLink,
  onCopyText,
  onOpenDecrypt,
  onTextChange,
  onSendText,
  onPickFile,
  onOpenCrypto,
  onFileChange,
  onDragEnter,
  onDragOver,
  onDragLeave,
  onDrop,
  basePath,
  renameOpen,
  renameDraft,
  renameNotice,
  onRenameChange,
  onRenameClose,
  onRenameConfirm,
  cryptoModalOpen,
  cryptoDraftEnabled,
  cryptoDraftPassword,
  cryptoNotice,
  onToggleCryptoDraft,
  onCryptoPasswordChange,
  onGenerateCryptoPassword,
  onCopyCryptoPassword,
  onCryptoClose,
  onCryptoConfirm,
  decryptModalOpen,
  decryptPassword,
  decryptNotice,
  onDecryptPasswordChange,
  onDecryptClose,
  onDecryptConfirm,
  toasts
}) {
  const shellMaxWidth = showAdRails ? ADS_SHELL_MAX_WIDTH : DEFAULT_SHELL_MAX_WIDTH

  return (
    <div className="flex min-h-screen w-full flex-col md:min-h-dvh max-md:min-h-[100svh]">
      <TopBar
        containerRef={containerRef}
        lang={lang}
        theme={theme}
        menuOpen={menuOpen}
        homeHref={homeHref}
        onToggleMenu={onToggleMenu}
        onSelectLang={onSelectLang}
        onSelectTheme={onSelectTheme}
        shellMaxWidth={shellMaxWidth}
      />

      <div
        className="flex min-h-0 px-3.5 pb-7 pt-4 max-md:px-2.5 max-md:pb-5 max-md:pt-3"
        style={mainHeight === null ? undefined : { minHeight: `${mainHeight}px` }}
      >
        <div
          className={
            showAdRails
              ? 'mx-auto grid w-full max-w-[1600px] flex-1 min-h-0 items-stretch gap-5 xl:grid-cols-[220px_minmax(0,1fr)_220px]'
              : 'mx-auto w-full max-w-[1180px] flex-1 min-h-0'
          }
        >
          {showAdRails ? <GoogleAdRail position="left" slot={GOOGLE_ADS_LEFT_SLOT} /> : null}

          <div className="flex h-full min-h-0 min-w-0 w-full flex-col">
            {screen === 'login' ? (
              isRoomEntryRoute ? (
                <div className="flex min-h-[clamp(240px,52dvh,560px)] items-center justify-center">
                  <div className="grid w-full max-w-[540px] justify-items-center gap-2.5 rounded-[14px] border border-[var(--border)] bg-[var(--panel)] px-6 py-7 text-center shadow-[0_14px_34px_rgba(23,43,77,0.12)] max-md:px-4 max-md:py-5">
                    {joining ? (
                      <span
                        className="h-11 w-11 animate-[spin_0.85s_linear_infinite] rounded-full border-[3px] border-[color-mix(in_srgb,var(--brand)_25%,transparent)] border-t-[var(--brand)]"
                        aria-hidden="true"
                      />
                    ) : null}
                    <h1 className="m-0 text-[clamp(22px,3.5vw,30px)] leading-[1.2] text-[var(--ink)]">
                      {joining ? t(lang, 'joiningRoom', { roomCode: roomJoinCode }) : t(lang, 'connectionClosed')}
                    </h1>
                    <p className="m-0 text-sm text-[var(--muted)]">
                      {joining ? t(lang, 'connecting') : (loginNotice.text || t(lang, 'connectionClosed'))}
                    </p>
                    <div className="mt-1 inline-flex flex-wrap justify-center gap-2">
                      <button
                        type="button"
                        className="inline-flex cursor-pointer items-center justify-center rounded-[10px] border border-[var(--border)] bg-[var(--surface-soft)] px-3 py-2 text-sm text-[var(--ink)] transition-transform duration-150 hover:-translate-y-px disabled:cursor-not-allowed disabled:opacity-60"
                        onClick={onGoHome}
                      >
                        {t(lang, 'returnHome')}
                      </button>
                      {!joining && canRetryJoin ? (
                        <button
                          type="button"
                          className="inline-flex cursor-pointer items-center justify-center rounded-[10px] border border-[var(--brand)] bg-[var(--brand)] px-3 py-2 text-sm text-white transition-transform duration-150 hover:-translate-y-px disabled:cursor-not-allowed disabled:border-[color-mix(in_srgb,var(--brand)_35%,transparent)] disabled:bg-[color-mix(in_srgb,var(--brand)_35%,transparent)] disabled:text-[var(--muted)] dark:text-[#081529]"
                          onClick={onRetryJoin}
                        >
                          {t(lang, 'retryJoin')}
                        </button>
                      ) : null}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex min-h-[clamp(240px,45dvh,500px)] items-center justify-center">
                  <LoginCard
                    channel={channelInput}
                    nickname={nicknameInput}
                    notice={loginNotice}
                    lang={lang}
                    isSubmitting={joining}
                    onChannelChange={onLoginChannelChange}
                    onNicknameChange={onLoginNicknameChange}
                    onEnter={onLoginEnter}
                  />
                </div>
              )
            ) : (
              <div className="flex min-h-0 flex-1 flex-col">
                <ChatLayout
                  roomCode={session.channel}
                  members={members}
                  clientCount={clientCount}
                  selfClientId={session.clientId}
                  nowMs={nowMs}
                  messages={messages}
                  text={textInput}
                  textUnitCount={textUnitCount}
                  textLimit={textLimit}
                  textCounterMode={textCounterMode}
                  overTextLimit={overTextLimit}
                  canSend={canSend}
                  reconnecting={reconnecting}
                  reconnectAttempt={reconnectAttempt}
                  cryptoEnabled={cryptoEnabled}
                  dragActive={dragActive}
                  resolveName={resolveName}
                  inviteLink={inviteLink}
                  onCopyRoomCode={onCopyRoomCode}
                  onLeave={onLeave}
                  onEditSelf={onEditSelf}
                  onCopyInviteLink={onCopyInviteLink}
                  onCopyText={onCopyText}
                  onOpenDecrypt={onOpenDecrypt}
                  onTextChange={onTextChange}
                  onSendText={onSendText}
                  onPickFile={onPickFile}
                  onOpenCrypto={onOpenCrypto}
                  onFileChange={onFileChange}
                  onDragEnter={onDragEnter}
                  onDragOver={onDragOver}
                  onDragLeave={onDragLeave}
                  onDrop={onDrop}
                  lang={lang}
                />
              </div>
            )}
          </div>

          {showAdRails ? <GoogleAdRail position="right" slot={GOOGLE_ADS_RIGHT_SLOT} /> : null}
        </div>
      </div>

      <Footer lang={lang} basePath={basePath} shellMaxWidth={shellMaxWidth} />

      <RenameModal
        open={renameOpen}
        value={renameDraft}
        notice={renameNotice}
        lang={lang}
        onChange={onRenameChange}
        onClose={onRenameClose}
        onConfirm={onRenameConfirm}
      />

      <CryptoModal
        open={cryptoModalOpen}
        enabled={cryptoDraftEnabled}
        password={cryptoDraftPassword}
        notice={cryptoNotice}
        lang={lang}
        onToggleEnabled={onToggleCryptoDraft}
        onPasswordChange={onCryptoPasswordChange}
        onGeneratePassword={onGenerateCryptoPassword}
        onCopyPassword={onCopyCryptoPassword}
        onClose={onCryptoClose}
        onConfirm={onCryptoConfirm}
      />

      <DecryptModal
        open={decryptModalOpen}
        password={decryptPassword}
        notice={decryptNotice}
        lang={lang}
        onPasswordChange={onDecryptPasswordChange}
        onClose={onDecryptClose}
        onConfirm={onDecryptConfirm}
      />

      <ToastHost toasts={toasts} />
    </div>
  )
}
