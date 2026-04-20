export const LANGS = ['en', 'zh', 'es', 'fr', 'ja']

export const SEO_KEYWORDS = [
  'free anonymous online clipboard',
  'temporary chat channel',
  'no login',
  'no signup',
  'just type and send',
  'anonymous chat',
  'online clipboard',
  'no signup chat',
  'no login chat',
  'instant text sharing',
  'disposable message board',
  'quick text sharing online'
]

export const PAGE_COPY = {
  en: {
    locale: 'en',
    nav: { home: 'Home', about: 'About', privacy: 'Privacy' },
    topbar: {
      homeAriaLabel: 'ClipChat home',
      brandSubline: 'Free anonymous online clipboard',
      brandNote: 'No login. No signup. Just type and send.',
      settingsAriaLabel: 'Settings',
      languageButtonAriaLabel: 'Language',
      languageMenuAriaLabel: 'Language menu',
      themeButtonAriaLabel: 'Theme',
      themeMenuAriaLabel: 'Theme menu',
      themeAuto: 'Auto',
      themeLight: 'Light',
      themeDark: 'Dark'
    },
    footer: {
      contact: 'Contact',
      rights: 'All rights reserved.',
      aboutTitle: 'About ClipChat',
      aboutDescription: 'Free anonymous online clipboard and temporary chat channel for instant text sharing, file transfer, and optional end-to-end encryption.',
      linksTitle: 'Quick links',
      guideLabel: 'Usage guide',
      privacyLabel: 'Privacy policy',
      aboutLabel: 'About'
    },
    landing: {
      title: 'ClipChat - Free Online Clipboard, No Login Temporary Anonymous Chat',
      description: 'ClipChat is a free anonymous online clipboard and temporary chat channel. No login. No signup. Just type and send for instant text sharing.',
      h1: 'Free anonymous online clipboard',
      intro:
        'Join a channel to quickly start chatting, transfer text, and send small files with no login or setup. It is ideal for one-off communication on public or unfamiliar devices.',
      badges: ['Chat room', 'No signup', 'File sharing', 'Optional encryption'],
      features: [
        ['No login chat', 'Create a channel and start chatting immediately.'],
        ['Online clipboard', 'Share short text, links, and snippets in seconds.'],
        ['Disposable message board', 'Use temporary channels for fast, anonymous coordination.'],
        ['Optional end-to-end encryption', 'Enable AES-based encryption when needed.']
      ],
      faq: [
        ['Do I need an account?', 'No. Enter a channel code and nickname to join.'],
        ['Can multiple teams use it together?', 'Yes. Each 4-character channel code is isolated.'],
        ['Is this anonymous chat?', 'Yes. No account system is required in normal usage.'],
        ['Do you store chat history?', 'No persistent history is kept after users disconnect.'],
        ['Can I share files?', 'Yes. File transfer is supported with size limits by channel load.'],
        ['Can I encrypt messages?', 'Yes. Optional end-to-end encryption is available in channel settings.']
      ],
      faqHeading: 'FAQ',
      guideHeading: 'How to use',
      guide:
        'Usage guide: enter a 4-character channel code and nickname, then join your temporary channel. Share the invite link for quick text sharing online. For sensitive discussions, turn on encryption.',
      form: {
        roomLabel: 'Channel code (4 letters or numbers)',
        nicknameLabel: 'Nickname',
        join: 'Join channel',
        noticeInvalid: 'Channel code must be 4 letters or numbers.',
        noticeNickname: 'Nickname cannot be empty.'
      }
    },
    about: {
      title: 'About ClipChat | free anonymous online clipboard',
      description: 'About ClipChat: a free anonymous online clipboard and temporary chat channel for instant text sharing.',
      h1: 'About ClipChat',
      sections: [
        ['What it is', 'ClipChat is a free anonymous online clipboard and temporary chat channel built for fast, low-friction communication.'],
        ['Why people use it', 'Users often need lightweight chat without account creation: quick support, short team syncs, ad-hoc events, and temporary project channels.'],
        ['Core principles', 'No signup, channel-based isolation, clear controls, and optional encryption for users who need stronger privacy.']
      ]
    },
    privacy: {
      title: 'Privacy policy | anonymous chat channels',
      description: 'Privacy overview for ClipChat and how temporary channel data is handled.',
      h1: 'Privacy policy',
      sections: [
        ['Data handling', 'The service is designed for temporary channels. Messages are delivered in real time and are not retained as long-term history after participants leave.'],
        ['Client data', 'Nickname and channel code are used only to establish and display channel presence.'],
        ['Security options', 'Optional end-to-end encryption can be enabled by users for sensitive conversations.'],
        ['Contact', 'For privacy questions, contact: contact@clipchat.com']
      ]
    }
  },
  zh: {
    locale: 'zh-CN',
    nav: { home: '首页', about: '关于', privacy: '隐私' },
    topbar: {
      homeAriaLabel: 'ClipChat 首页',
      brandSubline: '免费匿名在线剪贴板',
      brandNote: '无需登录 · 无需注册 · 输入即发送',
      settingsAriaLabel: '设置',
      languageButtonAriaLabel: '语言',
      languageMenuAriaLabel: '语言菜单',
      themeButtonAriaLabel: '主题',
      themeMenuAriaLabel: '主题菜单',
      themeAuto: '自动',
      themeLight: '亮色',
      themeDark: '暗色'
    },
    footer: {
      contact: '联系我们',
      rights: '保留所有权利。',
      aboutTitle: '关于 ClipChat',
      aboutDescription: '基于 WebSocket 的临时频道聊天，支持多频道、文件传输和可选端到端加密。',
      linksTitle: '快速链接',
      guideLabel: '使用指南',
      privacyLabel: '隐私政策',
      aboutLabel: '关于我们'
    },
    landing: {
      title: 'ClipChat - 免费匿名在线剪贴板，无需登录的临时匿名频道聊天',
      description: 'ClipChat 是免费匿名在线剪贴板和临时频道聊天工具。无需登录，无需注册，输入即发送，适合即时文本分享。',
      h1: '免费匿名在线剪贴板',
      intro:
        '进入频道即可快捷开始聊天、传送文本和小文件，无需登录、无需安装。无论是公共设备还是陌生设备，都能快速完成一次性沟通，用完即走。',
      badges: ['聊天室', '无需注册', '支持发送文件', '可选加密'],
      features: [
        ['无需注册', '输入频道号和昵称即可开始聊天。'],
        ['支持发送文件', '支持文件传输，文件大小会根据频道负载动态限制。'],
        ['隐私友好', '服务端不保留任何历史记录。'],
        ['可选端到端加密', '敏感沟通可开启 AES 加密。']
      ],
      faq: [
        ['需要注册账号吗？', '不需要，直接输入频道号与昵称即可。'],
        ['可以同时开多个频道吗？', '可以，不同频道号互相隔离。'],
        ['这是匿名聊天吗？', '是，默认无需账号体系。'],
        ['会保存聊天记录吗？', '消息转发到频道成员后即从服务端清除，不保留任何日志；如需更高保障，可开启端到端加密。'],
        ['支持发文件吗？', '支持，文件大小会根据频道负载限制。'],
        ['支持加密吗？', '支持，可在频道内开启端到端加密。']
      ],
      faqHeading: '常见问题',
      guideHeading: '使用指南',
      guide:
        '使用指南：输入 4 位频道号和昵称进入频道，把邀请链接发给同伴即可开始。需要更高隐私时可开启加密。这个产品定位就是临时沟通：即开即用，用完即走。',
      form: {
        roomLabel: '频道号（4 位字母或数字）',
        nicknameLabel: '昵称',
        join: '进入频道',
        noticeInvalid: '频道号必须为 4 位字母或数字。',
        noticeNickname: '昵称不能为空。'
      }
    },
    about: {
      title: '关于 ClipChat | 轻量匿名频道聊天',
      description: '了解 ClipChat：一个面向临时沟通的轻量匿名频道聊天工具。',
      h1: '关于 ClipChat',
      sections: [
        ['产品定位', 'ClipChat 面向临时在线沟通，强调轻量、快速、低门槛。'],
        ['典型场景', '临时会议、活动协同、快速客服沟通、短期项目讨论等。'],
        ['设计原则', '无需注册、频道隔离、默认隐私友好、可选加密。']
      ]
    },
    privacy: {
      title: '隐私政策 | 临时频道聊天',
      description: 'ClipChat 的隐私处理方式与安全说明。',
      h1: '隐私政策',
      sections: [
        ['数据处理', '本服务以临时会话为核心，消息用于实时分发，不提供长期历史留存。'],
        ['客户端信息', '昵称与频道号仅用于连接和频道内展示。'],
        ['安全能力', '可选端到端加密可用于更敏感的沟通场景。'],
        ['联系邮箱', '隐私相关问题请联系：contact@clipchat.com']
      ]
    }
  },
  es: {
    locale: 'es',
    nav: { home: 'Inicio', about: 'Acerca de', privacy: 'Privacidad' },
    topbar: {
      homeAriaLabel: 'Inicio de ClipChat',
      brandSubline: 'Canales temporales',
      brandNote: 'Canal temporal · listo en segundos',
      settingsAriaLabel: 'Ajustes',
      languageButtonAriaLabel: 'Idioma',
      languageMenuAriaLabel: 'Menú de idioma',
      themeButtonAriaLabel: 'Tema',
      themeMenuAriaLabel: 'Menú de tema',
      themeAuto: 'Auto',
      themeLight: 'Claro',
      themeDark: 'Oscuro'
    },
    footer: {
      contact: 'Contacto',
      rights: 'Todos los derechos reservados.',
      aboutTitle: 'Sobre ClipChat',
      aboutDescription: 'Chat temporal por WebSocket con canales múltiples, envío de archivos y cifrado opcional de extremo a extremo.',
      linksTitle: 'Enlaces rápidos',
      guideLabel: 'Guía de uso',
      privacyLabel: 'Política de privacidad',
      aboutLabel: 'Acerca de'
    },
    landing: {
      title: 'Canales de chat temporales gratis | chat ligero y anónimo',
      description: 'Chat ligero y anónimo sin registro. Crea canales temporales en segundos con privacidad y cifrado opcional.',
      h1: 'Canales de chat temporales gratis',
      intro:
        'Entra en un canal para empezar a chatear de inmediato, compartir texto y enviar archivos pequeños, sin registro ni configuración. Es ideal para necesidades de comunicación puntual en dispositivos públicos o desconocidos.',
      badges: ['Sala de chat', 'Sin registro', 'Compartir archivos', 'Cifrado opcional'],
      features: [
        ['Sin registro', 'Entra con código de canal y apodo.'],
        ['Multi-canal', 'Cada código separa equipos o temas.'],
        ['Privacidad', 'El servidor no conserva ningún historial de mensajes.'],
        ['Cifrado opcional', 'Activa cifrado de extremo a extremo cuando lo necesites.']
      ],
      faq: [
        ['¿Necesito cuenta?', 'No, no se requiere cuenta.'],
        ['¿Puedo crear varios canales?', 'Sí, cada código de 4 caracteres es independiente.'],
        ['¿Es chat anónimo?', 'Sí, está diseñado para uso anónimo sin registro.'],
        ['¿Guardan mensajes?', 'No se mantiene historial permanente después de salir.'],
        ['¿Puedo enviar archivos?', 'Sí, con límites por carga del canal.'],
        ['¿Hay cifrado?', 'Sí, se puede activar cifrado opcional.']
      ],
      faqHeading: 'Preguntas frecuentes',
      guideHeading: 'Cómo usarlo',
      guide:
        'Guía rápida: introduce código y apodo, entra en el canal y comparte el enlace. Para temas sensibles, activa el cifrado. Está pensado para comunicación temporal y rápida.',
      form: {
        roomLabel: 'Código de canal (4 letras o números)',
        nicknameLabel: 'Apodo',
        join: 'Entrar al canal',
        noticeInvalid: 'El código debe tener 4 letras o números.',
        noticeNickname: 'El apodo no puede estar vacío.'
      }
    },
    about: {
      title: 'Acerca de ClipChat | chat online simple',
      description: 'Herramienta de chat temporal, ligera y anónima para comunicación rápida.',
      h1: 'Acerca de ClipChat',
      sections: [
        ['Qué es', 'Una herramienta de chat temporal para colaboración rápida.'],
        ['Casos de uso', 'Soporte rápido, coordinación breve, eventos y equipos temporales.'],
        ['Principios', 'Sin registro, canales aislados y opciones de privacidad.']
      ]
    },
    privacy: {
      title: 'Política de privacidad | chat anónimo',
      description: 'Resumen de privacidad y manejo de datos en ClipChat.',
      h1: 'Política de privacidad',
      sections: [
        ['Tratamiento de datos', 'Diseñado para canales temporales y comunicación en tiempo real.'],
        ['Datos del cliente', 'Apodo y canal se usan para conexión y presencia.'],
        ['Seguridad', 'Cifrado opcional para conversaciones sensibles.'],
        ['Contacto', 'Preguntas de privacidad: contact@clipchat.com']
      ]
    }
  },
  fr: {
    locale: 'fr',
    nav: { home: 'Accueil', about: 'À propos', privacy: 'Confidentialité' },
    topbar: {
      homeAriaLabel: 'Accueil ClipChat',
      brandSubline: 'Canaux temporaires',
      brandNote: 'Canal temporaire · prêt en quelques secondes',
      settingsAriaLabel: 'Paramètres',
      languageButtonAriaLabel: 'Langue',
      languageMenuAriaLabel: 'Menu langue',
      themeButtonAriaLabel: 'Thème',
      themeMenuAriaLabel: 'Menu thème',
      themeAuto: 'Auto',
      themeLight: 'Clair',
      themeDark: 'Sombre'
    },
    footer: {
      contact: 'Contact',
      rights: 'Tous droits réservés.',
      aboutTitle: 'À propos de ClipChat',
      aboutDescription: 'Chat temporaire WebSocket avec canaux multiples, partage de fichiers et chiffrement de bout en bout en option.',
      linksTitle: 'Liens rapides',
      guideLabel: "Guide d'utilisation",
      privacyLabel: 'Politique de confidentialité',
      aboutLabel: 'À propos'
    },
    landing: {
      title: 'Canaux de chat temporaires gratuits | chat léger et anonyme',
      description: 'Chat léger et anonyme sans inscription. Créez des canaux temporaires en quelques secondes.',
      h1: 'Canaux de chat temporaires gratuits',
      intro:
        'Entrez dans un canal pour commencer à discuter rapidement, transférer du texte et de petits fichiers, sans inscription ni réglage. Idéal pour un besoin de communication ponctuel sur un appareil public ou inconnu.',
      badges: ['Salon de discussion', 'Sans inscription', 'Partage de fichiers', 'Chiffrement optionnel'],
      features: [
        ['Sans inscription', 'Code de canal + pseudo, puis discussion immédiate.'],
        ['Multi-canal', 'Chaque code crée un espace séparé.'],
        ['Vie privée', 'Le serveur ne conserve aucun historique des messages.'],
        ['Chiffrement optionnel', 'Activez le chiffrement de bout en bout si nécessaire.']
      ],
      faq: [
        ['Faut-il créer un compte ?', 'Non, aucun compte requis.'],
        ['Plusieurs canaux sont possibles ?', 'Oui, chaque code est indépendant.'],
        ['Est-ce un chat anonyme ?', 'Oui, usage anonyme par défaut.'],
        ['Conservez-vous les messages ?', 'Pas d’historique permanent après départ des utilisateurs.'],
        ['Partage de fichiers ?', 'Oui, avec des limites selon la charge.'],
        ['Chiffrement disponible ?', 'Oui, optionnel dans les paramètres du canal.']
      ],
      faqHeading: 'FAQ',
      guideHeading: 'Guide rapide',
      guide:
        'Guide rapide: entrez un code et un pseudo, ouvrez le canal, puis partagez le lien. Pour les échanges sensibles, activez le chiffrement.',
      form: {
        roomLabel: 'Code du canal (4 lettres ou chiffres)',
        nicknameLabel: 'Pseudo',
        join: 'Rejoindre le canal',
        noticeInvalid: 'Le code doit contenir 4 lettres ou chiffres.',
        noticeNickname: 'Le pseudo ne peut pas être vide.'
      }
    },
    about: {
      title: 'À propos de ClipChat | chat en ligne simple',
      description: 'Outil de chat temporaire, léger et anonyme.',
      h1: 'À propos de ClipChat',
      sections: [
        ['Présentation', 'Un outil de chat temporaire pour communication rapide.'],
        ['Usages', 'Coordination courte, support, événements et équipes temporaires.'],
        ['Principes', 'Sans inscription, isolation par canal et options de confidentialité.']
      ]
    },
    privacy: {
      title: 'Politique de confidentialité | chat anonyme',
      description: 'Comment ClipChat traite les données de canal temporaire.',
      h1: 'Politique de confidentialité',
      sections: [
        ['Traitement', 'Conçu pour des sessions temporaires et la diffusion temps réel.'],
        ['Données client', 'Pseudo et code canal servent uniquement à la connexion et présence.'],
        ['Sécurité', 'Chiffrement optionnel de bout en bout disponible.'],
        ['Contact', 'Questions: contact@clipchat.com']
      ]
    }
  },
  ja: {
    locale: 'ja',
    nav: { home: 'ホーム', about: 'このサービスについて', privacy: 'プライバシー' },
    topbar: {
      homeAriaLabel: 'ClipChat ホーム',
      brandSubline: '無料の一時チャンネル',
      brandNote: '一時チャンネル · 数秒で開始',
      settingsAriaLabel: '設定',
      languageButtonAriaLabel: '言語',
      languageMenuAriaLabel: '言語メニュー',
      themeButtonAriaLabel: 'テーマ',
      themeMenuAriaLabel: 'テーマメニュー',
      themeAuto: '自動',
      themeLight: 'ライト',
      themeDark: 'ダーク'
    },
    footer: {
      contact: '連絡先',
      rights: '無断転載を禁じます。',
      aboutTitle: 'ClipChat について',
      aboutDescription: 'WebSocket ベースの一時チャット。複数チャンネル、ファイル共有、任意のエンドツーエンド暗号化に対応。',
      linksTitle: 'クイックリンク',
      guideLabel: '使い方',
      privacyLabel: 'プライバシーポリシー',
      aboutLabel: 'このサービスについて'
    },
    landing: {
      title: '無料の一時チャットチャンネル | 軽量・匿名チャット',
      description: '登録不要で使える軽量・匿名チャット。数秒で一時チャンネルを作成できます。',
      h1: '無料の一時チャットチャンネル',
      intro:
        'チャンネルに入るだけで、すぐにチャットを始めて、テキストや小さなファイルをすばやく受け渡しできます。ログインや面倒な設定は不要で、公共端末や借り物端末での一時的な連絡に向いています。',
      badges: ['チャットルーム', '登録不要', 'ファイル共有', '任意暗号化'],
      features: [
        ['登録不要', 'チャンネルコードとニックネームだけで参加可能。'],
        ['複数チャンネル', '4文字コードごとに会話を分離。'],
        ['プライバシー重視', 'サーバーはチャット履歴を一切保持しません。'],
        ['任意のE2E暗号化', '必要時にエンドツーエンド暗号化を有効化できます。']
      ],
      faq: [
        ['アカウントは必要ですか？', '不要です。'],
        ['複数チャンネルを作れますか？', 'はい、可能です。'],
        ['匿名チャットですか？', 'はい、登録不要で匿名利用に適しています。'],
        ['履歴は保存されますか？', '退出後の恒久保存はしません。'],
        ['ファイル送信は可能ですか？', '可能です（サイズ制限あり）。'],
        ['暗号化は使えますか？', 'はい、任意で有効化できます。']
      ],
      faqHeading: 'よくある質問',
      guideHeading: '使い方',
      guide:
        '使い方: 4文字のチャンネルコードとニックネームを入力して参加し、招待リンクを共有します。機密性が必要な場合は暗号化を有効にしてください。',
      form: {
        roomLabel: 'チャンネルコード（英数字4文字）',
        nicknameLabel: 'ニックネーム',
        join: 'チャンネルに参加',
        noticeInvalid: 'チャンネルコードは英数字4文字です。',
        noticeNickname: 'ニックネームを入力してください。'
      }
    },
    about: {
      title: 'ClipChat について | シンプルなオンラインチャット',
      description: '一時的なオンライン会話向けの軽量チャットツール。',
      h1: 'ClipChat について',
      sections: [
        ['概要', '短時間のコミュニケーション向けに設計されたチャットです。'],
        ['利用シーン', '一時的な打ち合わせ、イベント連携、即時サポート。'],
        ['方針', '登録不要、チャンネル分離、プライバシー重視、任意暗号化。']
      ]
    },
    privacy: {
      title: 'プライバシーポリシー | 匿名チャット',
      description: 'ClipChat におけるデータ取り扱いの概要。',
      h1: 'プライバシーポリシー',
      sections: [
        ['データ取り扱い', '一時チャンネルとリアルタイム配信を前提に設計しています。'],
        ['クライアント情報', 'ニックネームとチャンネルコードは接続と表示にのみ利用します。'],
        ['セキュリティ', '必要に応じて任意のE2E暗号化を利用できます。'],
        ['連絡先', 'プライバシーに関するお問い合わせ: contact@clipchat.com']
      ]
    }
  }
}
