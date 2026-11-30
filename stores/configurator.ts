import { defineStore } from 'pinia'
import {
  DEFAULT_CONFIG,
  OPTION_LABELS,
  buildTitle,
  calculatePrice,
  configFromQuery,
  configToQuery,
  findOption,
  isSameConfig,
  isValidOption,
  priceBreakdown,
  type OptionKey,
  type QueryLike,
  type SpeakerConfig,
} from '~/utils/options'

export const useConfiguratorStore = defineStore('configurator', {
  state: (): SpeakerConfig => ({ ...DEFAULT_CONFIG }),

  getters: {
    config: (state): SpeakerConfig => ({
      color: state.color,
      grille: state.grille,
      handle: state.handle,
      size: state.size,
    }),
    price(): number {
      return calculatePrice(this.config)
    },
    breakdown(): ReturnType<typeof priceBreakdown> {
      return priceBreakdown(this.config)
    },
    title(): string {
      return buildTitle(this.config)
    },
    /** Human-readable one-liner, e.g. "Coral · Fabric grille · Leather handle · Standard". */
    summary(): string {
      const handle = findOption('handle', this.handle)
      return [
        findOption('color', this.color).name,
        `${findOption('grille', this.grille).name} grille`,
        handle.id === 'none' ? 'No handle' : `${handle.name} handle`,
        findOption('size', this.size).name,
      ].join(' · ')
    },
    colorHex(): string {
      return findOption('color', this.color).hex
    },
    /** Shareable query params. */
    query(): Record<OptionKey, string> {
      return configToQuery(this.config)
    },
    isDefault(): boolean {
      return isSameConfig(this.config, DEFAULT_CONFIG)
    },
  },

  actions: {
    /** Returns true when the value actually changed. Invalid values are ignored. */
    setOption<K extends OptionKey>(key: K, value: SpeakerConfig[K]): boolean {
      if (!isValidOption(key, value) || this[key] === value) return false
      this.$patch({ [key]: value } as Partial<SpeakerConfig>)
      return true
    },
    load(config: SpeakerConfig) {
      this.$patch(configFromQuery(config as unknown as QueryLike, DEFAULT_CONFIG))
    },
    /** Hydrate from a route query; missing/invalid keys keep their current value. */
    applyQuery(query: QueryLike) {
      this.$patch(configFromQuery(query, this.config))
    },
    reset() {
      this.$patch({ ...DEFAULT_CONFIG })
    },
    labelFor(key: OptionKey): string {
      return OPTION_LABELS[key]
    },
  },
})
