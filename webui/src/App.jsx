import AppView from './components/AppView'
import useAppViewProps from './hooks/useAppViewProps'
import useHydratedRoute from './hooks/useHydratedRoute'

export default function App() {
  const initialRoute = useHydratedRoute()
  const viewProps = useAppViewProps(initialRoute)

  return <AppView {...viewProps} />
}
