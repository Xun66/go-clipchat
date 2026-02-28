import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { PAGE_COPY, SEO_KEYWORDS } from '../../../seo/content.mjs'
import { getPageCopy, normalizeLang } from '../../seo/site'
import SeoHead from './SeoHead'
import SeoLayout from './SeoLayout'

export default function PrivacyPage() {
  const params = useParams()
  const navigate = useNavigate()
  const lang = normalizeLang(params.lang)
  const copy = getPageCopy(lang)

  useEffect(() => {
    if (params.lang && params.lang !== lang) {
      navigate(`/${lang}/privacy/`, { replace: true })
    }
  }, [lang, navigate, params.lang])

  return (
    <>
      <SeoHead
        htmlLang={copy.locale}
        lang={lang}
        pageType="privacy"
        title={copy.privacy.title}
        description={copy.privacy.description}
        keywords={SEO_KEYWORDS}
        ogType="article"
      />
      <SeoLayout lang={lang} pageType="privacy">
        <section className="grid gap-3">
          <h1 className="m-0 bg-[linear-gradient(130deg,var(--ink)_30%,var(--brand)_100%)] bg-clip-text text-[clamp(32px,4vw,54px)] leading-[1.05] tracking-[-0.01em] text-transparent">
            {copy.privacy.h1}
          </h1>
          <p className="m-0 max-w-[78ch] text-[15px] leading-[1.6] text-[var(--muted)]">{copy.privacy.description}</p>
        </section>
        <ul className="m-0 grid list-disc gap-4 pl-[22px]">
          {copy.privacy.sections.map(([title, text]) => (
            <li key={title} className="grid gap-1.5">
              <h2 className="m-0 text-[15px] font-bold tracking-[0.01em]">{title}</h2>
              <p className="m-0 text-sm leading-[1.62] text-[var(--muted)]">{text}</p>
            </li>
          ))}
        </ul>
      </SeoLayout>
    </>
  )
}

export function getStaticPaths() {
  return Object.keys(PAGE_COPY).map((lang) => `${lang}/privacy`)
}

export const entry = 'src/pages/seo/PrivacyPage.jsx'
export const Component = PrivacyPage
