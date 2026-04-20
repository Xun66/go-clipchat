import { Head } from 'vite-react-ssg'
import { buildCanonicalUrl, hreflangLinks } from '../../seo/site'

export default function SeoHead({
  htmlLang = 'en',
  lang,
  pageType,
  title,
  description,
  keywords,
  ogType = 'website',
  noindex = false,
  faqSchema = null
}) {
  const canonical = buildCanonicalUrl(lang, pageType)
  const xDefault = buildCanonicalUrl('en', pageType)

  return (
    <Head>
      <html lang={htmlLang} />
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords.join(', ')} />
      {noindex ? <meta name="robots" content="noindex,nofollow" /> : null}
      <link rel="canonical" href={canonical} />
      {hreflangLinks(pageType).map((item) => (
        <link key={item.lang} rel="alternate" hreflang={item.lang} href={item.href} />
      ))}
      <link rel="alternate" hreflang="x-default" href={xDefault} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content={ogType} />
      <meta property="og:url" content={canonical} />
      {faqSchema ? <script type="application/ld+json">{JSON.stringify(faqSchema)}</script> : null}
    </Head>
  )
}
