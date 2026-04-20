import SidebarMembers from './SidebarMembers'
import MessageTimeline from './MessageTimeline'
import Composer from './Composer'
import { t } from '../i18n'

export default function ChatLayout({
  roomCode,
  members,
  clientCount,
  selfClientId,
  nowMs,
  messages,
  text,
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
  lang
}) {
  return (
    <section className="flex h-full min-h-0 flex-1 flex-col py-4 max-md:py-3">
      <div className="grid h-full min-h-0 flex-1 gap-3 lg:grid-cols-[275px_minmax(0,1fr)]">
        <SidebarMembers
          roomCode={roomCode}
          members={members}
          clientCount={clientCount}
          selfClientId={selfClientId}
          nowMs={nowMs}
          reconnecting={reconnecting}
          reconnectAttempt={reconnectAttempt}
          onCopyRoomCode={onCopyRoomCode}
          onLeave={onLeave}
          onEditSelf={onEditSelf}
          lang={lang}
        />

        <main
          className="relative grid h-[clamp(360px,calc(100vh-250px),720px)] min-h-[360px] overflow-hidden rounded-[14px] border border-[var(--border)] bg-[var(--panel)] shadow-[0_14px_34px_rgba(23,43,77,0.12)] [grid-template-rows:minmax(0,1fr)_auto] md:h-[clamp(360px,calc(100dvh-250px),720px)] max-md:h-[clamp(280px,calc(100svh-300px),520px)] max-md:min-h-[280px]"
          onDragEnter={onDragEnter}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
        >
          <MessageTimeline
            messages={messages}
            roomCode={roomCode}
            resolveName={resolveName}
            inviteLink={inviteLink}
            onCopyInviteLink={onCopyInviteLink}
            onCopyText={onCopyText}
            onOpenDecrypt={onOpenDecrypt}
            lang={lang}
          />
          {dragActive ? (
            <div className="pointer-events-none absolute inset-0 z-10 grid place-items-center rounded-xl border-2 border-dashed border-[#5f85f0] bg-[rgba(31,95,255,0.08)] text-sm text-[#234285]">
              {t(lang, 'dragDropToSend')}
            </div>
          ) : null}
          <Composer
            text={text}
            textUnitCount={textUnitCount}
            textLimit={textLimit}
            textCounterMode={textCounterMode}
            overTextLimit={overTextLimit}
            canSend={canSend}
            cryptoEnabled={cryptoEnabled}
            lang={lang}
            onTextChange={onTextChange}
            onSendText={onSendText}
            onPickFile={onPickFile}
            onOpenCrypto={onOpenCrypto}
            onFileChange={onFileChange}
          />
        </main>
      </div>
    </section>
  )
}
