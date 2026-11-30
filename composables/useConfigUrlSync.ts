import { configToQuery, type OptionKey } from '~/utils/options'

/**
 * Two-way sync between the configurator store and the route query.
 * - Runs during SSR too, so a shared link renders the right build server-side.
 * - Uses router.replace (no history spam while clicking through options).
 * - Back/forward or a pasted link updates the store.
 */
export function useConfigUrlSync() {
  const store = useConfiguratorStore()
  const route = useRoute()
  const router = useRouter()

  store.applyQuery(route.query)

  const sameAsRoute = (q: Record<OptionKey, string>) =>
    (Object.keys(q) as OptionKey[]).every((k) => route.query[k] === q[k])

  watch(
    () => store.query,
    (q) => {
      if (sameAsRoute(q)) return
      router.replace({ query: { ...route.query, ...q } })
    },
  )

  watch(
    () => route.query,
    (q) => {
      if (route.path !== '/') return
      store.applyQuery(q)
    },
  )

  return { query: computed(() => configToQuery(store.config)) }
}
