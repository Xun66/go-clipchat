import { Head } from 'vite-react-ssg'
import { SUPPORTED_LANGS } from '../seo/site'
import { resolveRuntimeBasePath } from '../utils/runtimeBase'

export default function RootRedirectPage() {
  const runtimeBase = resolveRuntimeBasePath()
  const targetBase = runtimeBase.endsWith('/') ? runtimeBase.slice(0, -1) : runtimeBase
  const redirectScript = `
    (function () {
      var supported = ${JSON.stringify(SUPPORTED_LANGS)};
      var preferred = (navigator.languages || [navigator.language || 'en']).map(function (value) {
        return String(value || '').toLowerCase();
      });
      var lang = 'en';
      for (var i = 0; i < preferred.length; i += 1) {
        var primary = preferred[i].split('-')[0];
        if (supported.indexOf(primary) !== -1) {
          lang = primary;
          break;
        }
      }
      var base = ${JSON.stringify(targetBase)};
      window.location.replace(base + '/' + lang + '/');
    })();
  `

  return (
    <>
      <Head>
        <html lang="en" />
        <title>ClipChat Redirect</title>
        <meta name="robots" content="noindex,nofollow" />
      </Head>
      <main className="min-h-dvh">
        <noscript>
          <a href={`${targetBase}/en/`}>Continue to English landing page</a>
        </noscript>
        <script dangerouslySetInnerHTML={{ __html: redirectScript }} />
      </main>
    </>
  )
}
