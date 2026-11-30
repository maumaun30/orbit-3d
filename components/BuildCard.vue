<script setup lang="ts">
import type { SavedBuild } from '~/composables/useSavedBuilds'
import { findOption, formatPrice } from '~/utils/options'

const props = defineProps<{ build: SavedBuild }>()
const emit = defineEmits<{ load: []; compare: []; remove: [] }>()

const date = computed(() =>
  new Date(props.build.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
)
const color = computed(() => findOption('color', props.build.config.color))
const chips = computed(() => {
  const h = findOption('handle', props.build.config.handle)
  return [
    `${findOption('grille', props.build.config.grille).name} grille`,
    h.id === 'none' ? 'No handle' : `${h.name} handle`,
    findOption('size', props.build.config.size).name,
  ]
})
const headingId = `build-${props.build.id}`
</script>

<template>
  <article class="card flex flex-col overflow-hidden transition-transform duration-200 hover:-translate-y-0.5" :aria-labelledby="headingId">
    <div class="stage-bg flex h-[180px] items-center justify-center">
      <img
        v-if="build.thumbnail"
        :src="build.thumbnail"
        :alt="`${build.title} speaker`"
        class="h-full w-full object-contain"
        loading="lazy"
        decoding="async"
      />
      <SpeakerIllustration v-else :config="build.config" class="h-full" />
    </div>
    <div class="flex flex-col gap-3.5 p-5">
      <div>
        <h2 :id="headingId" class="text-title">{{ build.title }}</h2>
        <p class="text-[13px] leading-5 text-ink-muted">Saved <time :datetime="build.createdAt">{{ date }}</time></p>
      </div>
      <ul aria-label="Configuration" class="flex flex-wrap gap-1.5">
        <li class="flex h-7 items-center gap-1.5 rounded-full bg-surface-2 px-2.5 text-[13px] font-medium">
          <span class="h-2.5 w-2.5 rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/.15)]" :style="{ background: color.hex }" />{{ color.name }}
        </li>
        <li v-for="c in chips" :key="c" class="flex h-7 items-center rounded-full bg-surface-2 px-2.5 text-[13px] font-medium">{{ c }}</li>
      </ul>
      <div class="flex items-center justify-between gap-2">
        <div class="text-[22px] font-bold tracking-[-.02em]">{{ formatPrice(build.price) }}</div>
        <div class="flex gap-2">
          <button type="button" class="btn-secondary" @click="emit('load')">Load<span class="sr-only"> {{ build.title }}</span></button>
          <button type="button" class="btn-secondary" @click="emit('compare')">Compare<span class="sr-only"> {{ build.title }}</span></button>
          <button type="button" class="btn-secondary w-11 px-0" :aria-label="`Delete ${build.title}`" @click="emit('remove')">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /></svg>
          </button>
        </div>
      </div>
    </div>
  </article>
</template>
