import { useState } from 'react'

export default function useToastQueue() {
  const [toasts, setToasts] = useState([])

  function pushToast(text, type = 'info') {
    if (!text) {
      return
    }
    const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`
    setToasts((prev) => [...prev, { id, text, type }])
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id))
    }, 2600)
  }

  return { toasts, pushToast }
}
