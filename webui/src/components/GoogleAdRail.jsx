import { useEffect, useRef } from 'react'
import { GOOGLE_ADS_CLIENT } from '../config/ads'

let adsScriptPromise = null
const ADS_SCRIPT_ID = 'google-adsense-script'

function ensureAdsScript() {
  if (typeof window === 'undefined') {
    return Promise.resolve()
  }
  if (window.adsbygoogle) {
    return Promise.resolve()
  }
  if (adsScriptPromise) {
    return adsScriptPromise
  }

  adsScriptPromise = new Promise((resolve, reject) => {
    const existing = document.getElementById(ADS_SCRIPT_ID)
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true })
      existing.addEventListener('error', reject, { once: true })
      return
    }

    const script = document.createElement('script')
    script.id = ADS_SCRIPT_ID
    script.async = true
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(GOOGLE_ADS_CLIENT)}`
    script.crossOrigin = 'anonymous'
    script.addEventListener('load', () => resolve(), { once: true })
    script.addEventListener('error', reject, { once: true })
    document.head.appendChild(script)
  })

  return adsScriptPromise
}

export default function GoogleAdRail({ slot, position = 'left' }) {
  const adRef = useRef(null)

  useEffect(() => {
    let cancelled = false

    ensureAdsScript()
      .then(() => {
        if (cancelled || !adRef.current) {
          return
        }
        try {
          window.adsbygoogle = window.adsbygoogle || []
          window.adsbygoogle.push({})
        } catch {
          // Ignore duplicate push and third-party script errors.
        }
      })
      .catch(() => {
        // Ignore ad script load errors so layout stays stable.
      })

    return () => {
      cancelled = true
    }
  }, [])

  return (
    <aside className="hidden xl:block" aria-hidden="true">
      <div className="sticky top-[78px]">
        <div className="overflow-hidden rounded-[14px] border border-[var(--border)] bg-[var(--panel)] p-3 shadow-[0_14px_34px_rgba(23,43,77,0.12)]">
          <ins
            ref={adRef}
            className="adsbygoogle"
            style={{ display: 'block', width: '160px', minHeight: '600px' }}
            data-ad-client={GOOGLE_ADS_CLIENT}
            data-ad-slot={slot}
            data-ad-format="vertical"
            data-full-width-responsive="false"
            data-adtest={import.meta.env.DEV ? 'on' : undefined}
            data-position={position}
          />
        </div>
      </div>
    </aside>
  )
}
