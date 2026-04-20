import { useMemo, useRef } from 'react'
import { ADS_CONFIGURED } from '../config/ads'
import { buildLandingPath, buildRoomPath } from '../utils/path'
import { isValidChannelCode, normalizeChannelCode, normalizeNickname } from '../utils/session'
import useAppUiState from './useAppUiState'
import useChatRoomController from './useChatRoomController'
import useToastQueue from './useToastQueue'

export default function useAppViewProps(initialRoute) {
  const basePath = initialRoute.basePath
  const isRoomEntryRoute = initialRoute.isRoomPath
  const menuContainerRef = useRef(null)

  const { toasts, pushToast } = useToastQueue()
  const chat = useChatRoomController({
    basePath,
    initialLang: initialRoute.lang,
    pushToast
  })

  const showAdRails = ADS_CONFIGURED && chat.screen === 'chat'
  const ui = useAppUiState({ menuContainerRef })
  const homeHref = useMemo(() => buildLandingPath(basePath, chat.lang), [basePath, chat.lang])

  return {
    containerRef: menuContainerRef,
    lang: chat.lang,
    theme: ui.theme,
    menuOpen: ui.menuOpen,
    homeHref,
    onToggleMenu: (name) => ui.setMenuOpen(name),
    onSelectLang: (next) => {
      chat.setLang(next)
      if (isValidChannelCode(chat.session.channel)) {
        const nextPath = buildRoomPath(basePath, next, chat.session.channel)
        window.history.replaceState(null, '', `${nextPath}${window.location.search}${window.location.hash}`)
      }
      ui.setMenuOpen(null)
    },
    onSelectTheme: (next) => {
      ui.setTheme(next)
      ui.setMenuOpen(null)
    },
    mainHeight: ui.mainHeight,
    showAdRails,
    screen: chat.screen,
    isRoomEntryRoute,
    joining: chat.joining,
    roomJoinCode: chat.roomJoinCode,
    loginNotice: chat.loginNotice,
    canRetryJoin: chat.canRetryJoin,
    onRetryJoin: () => chat.connect({
      channel: chat.channelInput,
      nickname: chat.nicknameInput || chat.getPreferredNickname()
    }),
    onGoHome: () => window.location.assign(homeHref),
    channelInput: chat.channelInput,
    nicknameInput: chat.nicknameInput,
    onLoginChannelChange: (value) => chat.setChannelInput(normalizeChannelCode(value)),
    onLoginNicknameChange: (value) => {
      const next = normalizeNickname(value)
      chat.setNicknameInput(next)
      chat.rememberLastModifiedNickname(next)
    },
    onLoginEnter: () => chat.connect(),
    session: chat.session,
    members: chat.members,
    clientCount: chat.clientCount,
    nowMs: chat.nowMs,
    messages: chat.messages,
    textInput: chat.textInput,
    textUnitCount: chat.textUnitCount,
    textLimit: chat.textLimit,
    textCounterMode: chat.textCounterMode,
    overTextLimit: chat.overTextLimit,
    canSend: chat.canSend,
    reconnecting: chat.reconnecting,
    reconnectAttempt: chat.reconnectAttempt,
    cryptoEnabled: chat.cryptoEnabled,
    dragActive: chat.dragActive,
    resolveName: chat.resolveName,
    inviteLink: chat.inviteLink,
    onCopyRoomCode: () => void chat.copyRoomCode(),
    onLeave: chat.leaveRoom,
    onEditSelf: chat.openRename,
    onCopyInviteLink: () => void chat.copyInviteLink(),
    onCopyText: (text) => void chat.copyText(text),
    onOpenDecrypt: chat.openDecryptModal,
    onTextChange: chat.setTextInput,
    onSendText: chat.sendText,
    onPickFile: chat.pickFile,
    onOpenCrypto: chat.openCryptoModal,
    onFileChange: chat.onFileInputChange,
    onDragEnter: chat.onDragEnter,
    onDragOver: chat.onDragOver,
    onDragLeave: chat.onDragLeave,
    onDrop: chat.onDrop,
    basePath,
    renameOpen: chat.renameOpen,
    renameDraft: chat.renameDraft,
    renameNotice: chat.renameNotice,
    onRenameChange: (value) => {
      chat.setRenameDraft(value)
      if (chat.renameNotice) {
        chat.setRenameNotice('')
      }
    },
    onRenameClose: () => {
      chat.setRenameOpen(false)
      chat.setRenameNotice('')
    },
    onRenameConfirm: chat.confirmRename,
    cryptoModalOpen: chat.cryptoModalOpen,
    cryptoDraftEnabled: chat.cryptoDraftEnabled,
    cryptoDraftPassword: chat.cryptoDraftPassword,
    cryptoNotice: chat.cryptoNotice,
    onToggleCryptoDraft: (checked) => {
      chat.setCryptoDraftEnabled(checked)
      if (!checked) {
        chat.setCryptoNotice('')
      }
    },
    onCryptoPasswordChange: chat.setCryptoDraftPassword,
    onGenerateCryptoPassword: chat.generateCryptoPassword,
    onCopyCryptoPassword: chat.copyCryptoPassword,
    onCryptoClose: () => {
      chat.setCryptoModalOpen(false)
      chat.setCryptoNotice('')
    },
    onCryptoConfirm: chat.confirmCrypto,
    decryptModalOpen: chat.decryptModalOpen,
    decryptPassword: chat.decryptPassword,
    decryptNotice: chat.decryptNotice,
    onDecryptPasswordChange: chat.setDecryptPassword,
    onDecryptClose: chat.closeDecryptModal,
    onDecryptConfirm: chat.confirmDecryptSingle,
    toasts
  }
}
