import { Head } from 'vite-react-ssg'
import App from '../App'
import useHydratedRoute from '../hooks/useHydratedRoute'

export default function RoomShellPage() {
  const route = useHydratedRoute()
  const htmlLang = route.lang === 'zh' ? 'zh-CN' : route.lang

  return (
    <>
      <Head>
        <html lang={htmlLang} />
        <title>ClipChat App</title>
        <meta name="robots" content="noindex,nofollow" />
      </Head>
      <App />
    </>
  )
}
