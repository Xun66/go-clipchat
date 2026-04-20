import { ViteReactSSG } from 'vite-react-ssg'
import { routes } from './routes'
import { resolveRuntimeBasename } from './utils/runtimeBase'
import './styles.css'

export const createRoot = ViteReactSSG({
  routes,
  basename: resolveRuntimeBasename()
})
