<script setup lang="ts">
import { COLORS, GRILLES, HANDLES, SIZES, OPTION_LABELS, findOption, formatPrice, type OptionKey, type SpeakerConfig } from '~/utils/options'

const store = useConfiguratorStore()

const plus = (p: number) => (p ? `+${formatPrice(p)}` : '')

const colorOptions = COLORS.map((c) => ({ id: c.id, name: c.name, hex: c.hex }))
const grilleOptions = GRILLES.map((g) => ({ id: g.id, name: g.name, hint: plus(g.price) }))
const handleOptions = HANDLES.map((h) => ({ id: h.id, name: h.name, hint: h.price ? plus(h.price) : 'Included' }))
const sizeOptions = SIZES.map((s) => ({ id: s.id, name: s.name, hint: s.dims }))

/** v-model bridge: writes go through the store action so analytics fire once per real change. */
function bind<K extends OptionKey>(key: K) {
  return computed<SpeakerConfig[K]>({
    get: () => store[key] as SpeakerConfig[K],
    set: (value) => {
      if (store.setOption(key, value)) {
        track({ event: 'option_change', option: key, value: String(value), price: store.price })
      }
    },
  })
}
const color = bind('color')
const grille = bind('grille')
const handle = bind('handle')
const size = bind('size')

const colorName = computed(() => findOption('color', store.color).name)
</script>

<template>
  <form class="flex flex-col gap-6" aria-label="Speaker options" @submit.prevent>
    <OptionsRadioGroup v-model="color" name="color" :legend="OPTION_LABELS.color" :options="colorOptions" variant="swatch" :current="colorName" />
    <OptionsRadioGroup v-model="grille" name="grille" :legend="OPTION_LABELS.grille" :options="grilleOptions" variant="segmented" />
    <OptionsRadioGroup v-model="handle" name="handle" :legend="OPTION_LABELS.handle" :options="handleOptions" variant="chip" />
    <OptionsRadioGroup v-model="size" name="size" :legend="OPTION_LABELS.size" :options="sizeOptions" variant="chip" />
  </form>
</template>
