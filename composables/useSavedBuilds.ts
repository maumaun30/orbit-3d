import { calculatePrice, configFromQuery, buildTitle, type SpeakerConfig } from '~/utils/options'

export interface SavedBuild {
  id: string
  title: string
  config: SpeakerConfig
  price: number
  thumbnail: string | null
  createdAt: string
}

const STORAGE_KEY = 'orbit:builds:v1'
const MAX_BUILDS = 24

function readStorage(): SavedBuild[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    // Re-validate everything coming out of storage: it's user-editable.
    return parsed
      .filter((b): b is SavedBuild => !!b && typeof b === 'object' && typeof (b as SavedBuild).id === 'string')
      .map((b) => {
        const config = configFromQuery((b.config ?? {}) as unknown as Record<string, unknown>)
        return {
          id: b.id,
          title: buildTitle(config),
          config,
          price: calculatePrice(config),
          thumbnail: typeof b.thumbnail === 'string' && b.thumbnail.startsWith('data:image/') ? b.thumbnail : null,
          createdAt: typeof b.createdAt === 'string' ? b.createdAt : new Date(0).toISOString(),
        }
      })
  } catch {
    return []
  }
}

function writeStorage(builds: SavedBuild[]): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(builds))
    return true
  } catch {
    // Quota exceeded: retry once without thumbnails before giving up.
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(builds.map((b) => ({ ...b, thumbnail: null }))))
      return true
    } catch {
      return false
    }
  }
}

const newId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`

/** localStorage-backed saved builds, shared across pages via useState. */
export function useSavedBuilds() {
  const builds = useState<SavedBuild[]>('saved-builds', () => [])
  const ready = useState('saved-builds-ready', () => false)

  function refresh() {
    builds.value = readStorage()
    ready.value = true
  }

  onMounted(() => {
    if (!ready.value) refresh()
  })

  function save(config: SpeakerConfig, thumbnail: string | null): SavedBuild | null {
    const build: SavedBuild = {
      id: newId(),
      title: buildTitle(config),
      config: { ...config },
      price: calculatePrice(config),
      thumbnail,
      createdAt: new Date().toISOString(),
    }
    const next = [build, ...builds.value].slice(0, MAX_BUILDS)
    if (!writeStorage(next)) return null
    builds.value = readStorage()
    track({ event: 'build_saved', build_id: build.id, price: build.price, config: build.title })
    return build
  }

  function remove(id: string): boolean {
    const next = builds.value.filter((b) => b.id !== id)
    if (!writeStorage(next)) return false
    builds.value = next
    return true
  }

  const byId = (id: string | null | undefined) => builds.value.find((b) => b.id === id) ?? null

  return { builds: computed(() => builds.value), ready: computed(() => ready.value), save, remove, byId, refresh }
}
