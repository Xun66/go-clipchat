import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { PAGE_COPY, SEO_KEYWORDS } from '../../../seo/content.mjs'
import { getPageCopy, normalizeLang } from '../../seo/site'
import SeoHead from './SeoHead'
import SeoLayout from './SeoLayout'

export default function AboutPage() {
  const params = useParams()
  const navigate = useNavigate()
  const lang = normalizeLang(params.lang)
  const copy = getPageCopy(lang)

  useEffect(() => {
    if (params.lang && params.lang !== lang) {
      navigate(`/${lang}/about/`, { replace: true })
    }
  }, [lang, navigate, params.lang])

  return (
    <>
      <SeoHead
        htmlLang={copy.locale}
        lang={lang}
        pageType="about"
        title={copy.about.title}
        description={copy.about.description}
        keywords={SEO_KEYWORDS}
        ogType="article"
      />
      <SeoLayout lang={lang} pageType="about">
        <section className="grid gap-3">
          <h1 className="m-0 bg-[linear-gradient(130deg,var(--ink)_30%,var(--brand)_100%)] bg-clip-text text-[clamp(32px,4vw,54px)] leading-[1.05] tracking-[-0.01em] text-transparent">
            {copy.about.h1}
          </h1>
          <p className="m-0 max-w-[78ch] text-[15px] leading-[1.6] text-[var(--muted)]">{copy.about.description}</p>
        </section>
        <div className="overflow-hidden rounded-[14px] border border-[var(--border)] bg-[color-mix(in_srgb,var(--panel)_97%,var(--surface-soft)_3%)] divide-y divide-[var(--border)]">
          {copy.about.sections.map(([title, text]) => (
            <section key={title} className="grid gap-2 px-6 py-5">
              <h2 className="m-0 text-[15px] font-bold tracking-[0.01em]">{title}</h2>
              <p className="m-0 text-sm leading-[1.62] text-[var(--muted)]">{text}</p>
            </section>
          ))}
        </div>
      </SeoLayout>
    </>
  )
}

export function getStaticPaths() {
  return Object.keys(PAGE_COPY).map((lang) => `${lang}/about`)
}

export const entry = 'src/pages/seo/AboutPage.jsx'
export const Component = AboutPage
