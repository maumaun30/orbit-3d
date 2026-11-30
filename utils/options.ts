/**
 * Single source of truth for every configurable option and its price.
 * Everything else (UI, store, URL parsing, 3D materials) derives from this.
 */

export const COLORS = [
  { id: 'graphite', name: 'Graphite', hex: '#3A3B3F', price: 0 },
  { id: 'sand', name: 'Sand', hex: '#D8C7A8', price: 0 },
  { id: 'ocean', name: 'Ocean', hex: '#2F5D7C', price: 0 },
  { id: 'sage', name: 'Sage', hex: '#8FA58A', price: 0 },
  { id: 'coral', name: 'Coral', hex: '#E8735F', price: 0 },
] as const

export const GRILLES = [
  { id: 'fabric', name: 'Fabric', price: 0, roughness: 0.95, metalness: 0 },
  { id: 'metal', name: 'Metal', price: 20, roughness: 0.32, metalness: 0.9 },
] as const

export const HANDLES = [
  { id: 'none', name: 'None', price: 0 },
  { id: 'leather', name: 'Leather', price: 29, hex: '#6E4B34', roughness: 0.72, metalness: 0 },
  { id: 'aluminum', name: 'Aluminum', price: 39, hex: '#C5C8CD', roughness: 0.28, metalness: 1 },
] as const

export const SIZES = [
  { id: 'mini', name: 'Mini', price: 129, scale: 0.78, dims: '14 × 9 × 6 cm' },
  { id: 'standard', name: 'Standard', price: 179, scale: 1, dims: '20 × 12 × 7.5 cm' },
  { id: 'max', name: 'Max', price: 249, scale: 1.22, dims: '26 × 16 × 9 cm' },
] as const

export type ColorId = (typeof COLORS)[number]['id']
export type GrilleId = (typeof GRILLES)[number]['id']
export type HandleId = (typeof HANDLES)[number]['id']
export type SizeId = (typeof SIZES)[number]['id']

export interface SpeakerConfig {
  color: ColorId
  grille: GrilleId
  handle: HandleId
  size: SizeId
}

export type OptionKey = keyof SpeakerConfig

export const DEFAULT_CONFIG: Readonly<SpeakerConfig> = Object.freeze({
  color: 'coral',
  grille: 'fabric',
  handle: 'leather',
  size: 'standard',
})

export const OPTION_GROUPS = {
  color: COLORS,
  grille: GRILLES,
  handle: HANDLES,
  size: SIZES,
} as const

export const OPTION_LABELS: Record<OptionKey, string> = {
  color: 'Body color',
  grille: 'Grille',
  handle: 'Handle',
  size: 'Size',
}

type Option<K extends OptionKey> = (typeof OPTION_GROUPS)[K][number]

export function findOption<K extends OptionKey>(key: K, id: SpeakerConfig[K]): Option<K> {
  const list = OPTION_GROUPS[key] as readonly Option<K>[]
  const found = list.find((o) => o.id === id)
  if (!found) throw new Error(`Unknown ${key} option: ${String(id)}`)
  return found
}

export function isValidOption<K extends OptionKey>(key: K, value: unknown): value is SpeakerConfig[K] {
  return typeof value === 'string' && (OPTION_GROUPS[key] as readonly { id: string }[]).some((o) => o.id === value)
}

export function calculatePrice(config: SpeakerConfig): number {
  return (Object.keys(OPTION_GROUPS) as OptionKey[]).reduce(
    (sum, key) => sum + findOption(key, config[key] as never).price,
    0,
  )
}

export interface PriceLine {
  key: OptionKey
  label: string
  value: string
  price: number
}

export function priceBreakdown(config: SpeakerConfig): PriceLine[] {
  return (Object.keys(OPTION_GROUPS) as OptionKey[]).map((key) => {
    const opt = findOption(key, config[key] as never)
    return { key, label: OPTION_LABELS[key], value: opt.name, price: opt.price }
  })
}

export function buildTitle(config: SpeakerConfig): string {
  return `${findOption('color', config.color).name} ${findOption('size', config.size).name}`
}

export function formatPrice(value: number): string {
  return `$${value.toLocaleString('en-US')}`
}

export function formatPriceDelta(value: number): string {
  if (value === 0) return '+$0'
  return `${value > 0 ? '+' : '−'}$${Math.abs(value)}`
}

/** Query string ⇄ config. Unknown or invalid values fall back to defaults. */
export type QueryLike = Record<string, unknown>

export function configFromQuery(query: QueryLike, base: SpeakerConfig = DEFAULT_CONFIG): SpeakerConfig {
  const pick = (v: unknown) => (Array.isArray(v) ? v[0] : v)
  const next = { ...base }
  for (const key of Object.keys(OPTION_GROUPS) as OptionKey[]) {
    const raw = pick(query[key])
    if (isValidOption(key, raw)) (next as Record<OptionKey, string>)[key] = raw
  }
  return next
}

export function configToQuery(config: SpeakerConfig): Record<OptionKey, string> {
  return { color: config.color, grille: config.grille, handle: config.handle, size: config.size }
}

export function isSameConfig(a: SpeakerConfig, b: SpeakerConfig): boolean {
  return a.color === b.color && a.grille === b.grille && a.handle === b.handle && a.size === b.size
}
