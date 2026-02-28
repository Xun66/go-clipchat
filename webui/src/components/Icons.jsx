const DEFAULT_ICON = 'h-5 w-5 fill-none stroke-current [stroke-width:1.9] [stroke-linecap:round] [stroke-linejoin:round]'
const MINI_ICON = 'h-3.5 w-3.5 fill-none stroke-current [stroke-width:1.9] [stroke-linecap:round] [stroke-linejoin:round]'
const SMALL_ICON = 'h-4 w-4 fill-none stroke-current [stroke-width:1.8] [stroke-linecap:round] [stroke-linejoin:round]'
const FILLED_ICON = 'h-4 w-4'

export function LeaveIcon({ className = DEFAULT_ICON }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M16 17l5-5-5-5" />
      <path d="M21 12H9" />
      <path d="M12 19H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h7" />
    </svg>
  )
}

export function FileIcon({ className = DEFAULT_ICON }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M14 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7z" />
      <path d="M14 2v5h5" />
      <path d="M9 13h6" />
      <path d="M9 17h6" />
    </svg>
  )
}

export function LockIcon({ className = DEFAULT_ICON }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V8a4 4 0 1 1 8 0v3" />
    </svg>
  )
}

export function EditIcon({ className = MINI_ICON }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4z" />
    </svg>
  )
}

export function DownloadIcon({ className = SMALL_ICON }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3v12" />
      <path d="M7 10l5 5 5-5" />
      <path d="M5 21h14" />
    </svg>
  )
}

export function CopyIcon({ className = FILLED_ICON }) {
  return (
    <svg className={className} viewBox="0 0 1024 1024" aria-hidden="true">
      <path
        d="M128 128v640h224v-64H192V192h384v32h64V128z m256 128v640h512V256z m64 64h384v512H448z"
        fill="currentColor"
      />
    </svg>
  )
}

export function DiceIcon({ className = FILLED_ICON }) {
  return (
    <svg className={className} viewBox="0 0 1024 1024" aria-hidden="true">
      <path
        d="M213.333333 128 810.666667 128C857.6 128 896 166.4 896 213.333333L896 810.666667C896 857.6 857.6 896 810.666667 896L213.333333 896C166.4 896 128 857.6 128 810.666667L128 213.333333C128 166.4 166.4 128 213.333333 128M298.666667 213.333333C251.733333 213.333333 213.333333 251.733333 213.333333 298.666667 213.333333 345.6 251.733333 384 298.666667 384 345.6 384 384 345.6 384 298.666667 384 251.733333 345.6 213.333333 298.666667 213.333333M725.333333 640C678.4 640 640 678.4 640 725.333333 640 772.266667 678.4 810.666667 725.333333 810.666667 772.266667 810.666667 810.666667 772.266667 810.666667 725.333333 810.666667 678.4 772.266667 640 725.333333 640M725.333333 213.333333C678.4 213.333333 640 251.733333 640 298.666667 640 345.6 678.4 384 725.333333 384 772.266667 384 810.666667 345.6 810.666667 298.666667 810.666667 251.733333 772.266667 213.333333 725.333333 213.333333M512 426.666667C465.066667 426.666667 426.666667 465.066667 426.666667 512 426.666667 558.933333 465.066667 597.333333 512 597.333333 558.933333 597.333333 597.333333 558.933333 597.333333 512 597.333333 465.066667 558.933333 426.666667 512 426.666667M298.666667 640C251.733333 640 213.333333 678.4 213.333333 725.333333 213.333333 772.266667 251.733333 810.666667 298.666667 810.666667 345.6 810.666667 384 772.266667 384 725.333333 384 678.4 345.6 640 298.666667 640Z"
        fill="currentColor"
      />
    </svg>
  )
}
