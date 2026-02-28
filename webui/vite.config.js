import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { join } from 'node:path'
import { writeFile } from 'node:fs/promises'
import { SitemapStream, streamToPromise } from 'sitemap'

const LANGS = ['en', 'zh', 'es', 'fr', 'ja']
const DEFAULT_SITE_ORIGIN = 'https://example.com'

function normalizeSiteOrigin(raw) {
  const value = String(raw || '').trim()
  if (!value) {
    return DEFAULT_SITE_ORIGIN
  }

  try {
    const parsed = new URL(value)
    return `${parsed.protocol}//${parsed.host}`
  } catch {
    return DEFAULT_SITE_ORIGIN
  }
}

function normalizeSiteBasePath(raw) {
  const value = String(raw || '').trim()
  if (!value || value === '/') {
    return '/'
  }

  const trimmed = value.replace(/^\/+|\/+$/g, '')
  if (!trimmed) {
    return '/'
  }
  return `/${trimmed}/`
}

function joinSiteURL(origin, basePath, routePath) {
  const routeValue = String(routePath || '/')
  if (basePath === '/') {
    return new URL(routeValue, `${origin}/`).toString()
  }
  const relativeRoute = routeValue.replace(/^\/+/, '')
  return new URL(relativeRoute, `${origin}${basePath}`).toString()
}

async function generateSitemap(outDir, siteOrigin, siteBasePath) {
  const stream = new SitemapStream({ hostname: siteOrigin })
  const pages = [
    ...LANGS.map((lang) => ({ path: `/${lang}/`, priority: lang === 'en' ? 1 : 0.8 })),
    ...LANGS.map((lang) => ({ path: `/${lang}/about/`, priority: 0.8 })),
    ...LANGS.map((lang) => ({ path: `/${lang}/privacy/`, priority: 0.8 }))
  ]

  for (const page of pages) {
    const links = LANGS.map((lang) => ({
      lang,
      url:
        page.path.endsWith('/about/')
          ? joinSiteURL(siteOrigin, siteBasePath, `/${lang}/about/`)
          : page.path.endsWith('/privacy/')
            ? joinSiteURL(siteOrigin, siteBasePath, `/${lang}/privacy/`)
            : joinSiteURL(siteOrigin, siteBasePath, `/${lang}/`)
    }))
    links.push({
      lang: 'x-default',
      url:
        page.path.endsWith('/about/')
          ? joinSiteURL(siteOrigin, siteBasePath, '/en/about/')
          : page.path.endsWith('/privacy/')
            ? joinSiteURL(siteOrigin, siteBasePath, '/en/privacy/')
            : joinSiteURL(siteOrigin, siteBasePath, '/en/')
    })

    stream.write({
      url: siteBasePath === '/' ? page.path : `${siteBasePath}${page.path.replace(/^\/+/, '')}`,
      changefreq: page.path === '/en/' ? 'daily' : 'weekly',
      priority: page.priority,
      links
    })
  }

  stream.end()
  const sitemap = await streamToPromise(stream)
  await writeFile(join(outDir, 'sitemap.xml'), sitemap.toString('utf8'), 'utf8')
}

async function generateRobots(outDir, siteOrigin, siteBasePath) {
  const sitemapURL = joinSiteURL(siteOrigin, siteBasePath, '/sitemap.xml')
  const robots = [
    'User-agent: *',
    'Allow: /',
    '',
    'Disallow: /en/room/',
    'Disallow: /es/room/',
    'Disallow: /fr/room/',
    'Disallow: /ja/room/',
    'Disallow: /zh/room/',
    '',
    `Sitemap: ${sitemapURL}`
  ].join('\n')
  await writeFile(join(outDir, 'robots.txt'), robots, 'utf8')
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const siteOrigin = normalizeSiteOrigin(env.VITE_SITE_ORIGIN)
  const siteBasePath = normalizeSiteBasePath(env.VITE_SITE_BASE_PATH)

  return {
    plugins: [react()],
    base: '/',
    ssgOptions: {
      dirStyle: 'nested',
      async onFinished(dir) {
        await generateSitemap(dir, siteOrigin, siteBasePath)
        await generateRobots(dir, siteOrigin, siteBasePath)
      }
    },
    build: {
      outDir: 'dist',
      emptyOutDir: true
    }
  }
})
