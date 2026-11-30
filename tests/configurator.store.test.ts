import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useConfiguratorStore } from '~/stores/configurator'
import { buildShareUrl } from '~/composables/useShareLink'
import {
  COLORS,
  DEFAULT_CONFIG,
  GRILLES,
  HANDLES,
  SIZES,
  calculatePrice,
  configFromQuery,
  configToQuery,
  type SpeakerConfig,
} from '~/utils/options'

describe('useConfiguratorStore', () => {
  beforeEach(() => setActivePinia(createPinia()))

  describe('price', () => {
    it('starts from the default build price', () => {
      const store = useConfiguratorStore()
      // standard 179 + fabric 0 + leather 29
      expect(store.price).toBe(208)
      expect(store.isDefault).toBe(true)
    })

    it('adds size base + grille + handle surcharges', () => {
      const store = useConfiguratorStore()
      store.setOption('size', 'max')
      store.setOption('grille', 'metal')
      store.setOption('handle', 'aluminum')
      expect(store.price).toBe(249 + 20 + 39)
    })

    it('treats colour as price-neutral', () => {
      const store = useConfiguratorStore()
      const before = store.price
      for (const c of COLORS) {
        store.setOption('color', c.id)
        expect(store.price).toBe(before)
      }
    })

    it('matches calculatePrice for every combination', () => {
      const store = useConfiguratorStore()
      for (const size of SIZES)
        for (const grille of GRILLES)
          for (const handle of HANDLES) {
            store.load({ ...DEFAULT_CONFIG, size: size.id, grille: grille.id, handle: handle.id })
            expect(store.price).toBe(size.price + grille.price + handle.price)
            expect(store.price).toBe(calculatePrice(store.config))
          }
    })

    it('mini with no handle is the cheapest build', () => {
      const store = useConfiguratorStore()
      store.load({ color: 'sage', grille: 'fabric', handle: 'none', size: 'mini' })
      expect(store.price).toBe(129)
    })

    it('exposes a breakdown that sums to the total', () => {
      const store = useConfiguratorStore()
      store.setOption('grille', 'metal')
      const sum = store.breakdown.reduce((s, l) => s + l.price, 0)
      expect(sum).toBe(store.price)
      expect(store.breakdown.map((l) => l.key)).toEqual(['color', 'grille', 'handle', 'size'])
    })
  })

  describe('setOption', () => {
    it('returns true only for real changes', () => {
      const store = useConfiguratorStore()
      expect(store.setOption('color', 'coral')).toBe(false) // already default
      expect(store.setOption('color', 'ocean')).toBe(true)
      expect(store.color).toBe('ocean')
    })

    it('rejects values that are not in the options config', () => {
      const store = useConfiguratorStore()
      expect(store.setOption('color', 'hotpink' as SpeakerConfig['color'])).toBe(false)
      expect(store.color).toBe(DEFAULT_CONFIG.color)
    })
  })

  describe('summary + title', () => {
    it('describes the build in words', () => {
      const store = useConfiguratorStore()
      expect(store.title).toBe('Coral Standard')
      expect(store.summary).toBe('Coral · Fabric grille · Leather handle · Standard')
      store.setOption('handle', 'none')
      expect(store.summary).toContain('No handle')
    })
  })

  describe('URL sync', () => {
    it('serialises the config to query params', () => {
      const store = useConfiguratorStore()
      store.setOption('color', 'graphite')
      store.setOption('size', 'mini')
      expect(store.query).toEqual({ color: 'graphite', grille: 'fabric', handle: 'leather', size: 'mini' })
    })

    it('hydrates from a route query', () => {
      const store = useConfiguratorStore()
      store.applyQuery({ color: 'ocean', grille: 'metal', handle: 'none', size: 'max' })
      expect(store.config).toEqual({ color: 'ocean', grille: 'metal', handle: 'none', size: 'max' })
      expect(store.price).toBe(249 + 20)
    })

    it('ignores invalid or unknown params and keeps current values', () => {
      const store = useConfiguratorStore()
      store.setOption('size', 'max')
      store.applyQuery({ color: '<script>', grille: 'wood', size: 42, utm_source: 'x' })
      expect(store.config).toEqual({ ...DEFAULT_CONFIG, size: 'max' })
    })

    it('only applies the keys that are present', () => {
      const store = useConfiguratorStore()
      store.applyQuery({ grille: 'metal' })
      expect(store.config).toEqual({ ...DEFAULT_CONFIG, grille: 'metal' })
    })

    it('takes the first value when a param is repeated (?color=a&color=b)', () => {
      const store = useConfiguratorStore()
      store.applyQuery({ color: ['sage', 'sand'] })
      expect(store.color).toBe('sage')
    })

    it('round-trips through query params', () => {
      const store = useConfiguratorStore()
      const config: SpeakerConfig = { color: 'sand', grille: 'metal', handle: 'aluminum', size: 'mini' }
      store.load(config)
      const restored = useConfiguratorStore(createPinia())
      restored.applyQuery(store.query)
      expect(restored.config).toEqual(config)
    })

    it('reset() goes back to defaults', () => {
      const store = useConfiguratorStore()
      store.applyQuery({ color: 'ocean', size: 'max' })
      store.reset()
      expect(store.isDefault).toBe(true)
    })
  })
})

describe('query helpers', () => {
  it('configFromQuery falls back to defaults for an empty query', () => {
    expect(configFromQuery({})).toEqual(DEFAULT_CONFIG)
  })

  it('configToQuery / configFromQuery are inverse', () => {
    const c: SpeakerConfig = { color: 'graphite', grille: 'metal', handle: 'none', size: 'max' }
    expect(configFromQuery(configToQuery(c))).toEqual(c)
  })

  it('buildShareUrl produces a shareable link', () => {
    const url = buildShareUrl('https://orbit.example/', { color: 'ocean', grille: 'metal', handle: 'none', size: 'max' })
    expect(url).toBe('https://orbit.example/?color=ocean&grille=metal&handle=none&size=max')
    const parsed = Object.fromEntries(new URL(url).searchParams)
    expect(configFromQuery(parsed)).toEqual({ color: 'ocean', grille: 'metal', handle: 'none', size: 'max' })
  })
})
