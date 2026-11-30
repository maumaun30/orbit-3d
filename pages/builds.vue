<script setup lang="ts">
import type { SavedBuild } from '~/composables/useSavedBuilds'
import { configToQuery } from '~/utils/options'

const { builds, ready, remove } = useSavedBuilds()
const store = useConfiguratorStore()
const toast = useToast()
const listRef = ref<HTMLElement>()

function load(b: SavedBuild) {
  store.load(b.config)
  navigateTo({ path: '/', query: configToQuery(b.config) })
}

function compare(b: SavedBuild) {
  const other = builds.value.find((x) => x.id !== b.id)
  navigateTo({ path: '/compare', query: { a: b.id, ...(other ? { b: other.id } : {}) } })
}

async function onRemove(b: SavedBuild) {
  if (!remove(b.id)) return toast.show('Couldn’t delete — storage unavailable', 'error')
  toast.show(`${b.title} deleted`)
  // Keep keyboard focus somewhere sensible after the card disappears.
  await nextTick()
  ;(listRef.value?.querySelector('article button') as HTMLElement | null)?.focus()
}

const countLabel = computed(() =>
  builds.value.length
    ? `${builds.value.length} build${builds.value.length === 1 ? '' : 's'} · load one to keep editing, or pick two to compare.`
    : 'Builds you save from the configurator show up here.',
)

useSeoMeta({
  title: 'Saved builds',
  description: 'Your saved Orbit One speaker builds. Load one back into the 3D configurator or compare two side by side.',
  ogTitle: 'Saved builds · Orbit',
})

const siteUrl = useRuntimeConfig().public.siteUrl
useJsonLd(() => ({
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  name: 'Saved builds',
  description: 'Your saved Orbit One speaker builds.',
  url: `${siteUrl}/builds`,
  isPartOf: { '@type': 'WebSite', name: 'Orbit', url: siteUrl || '/' },
}))
</script>

<template>
  <div class="flex flex-1 flex-col gap-8 px-5 pb-12 pt-4 sm:px-10 sm:pt-6">
    <div class="flex flex-wrap items-end justify-between gap-6">
      <div>
        <h1 class="text-[36px] font-bold leading-[44px] tracking-[-.03em] sm:text-display">Saved builds</h1>
        <p class="mt-2 text-body text-ink-muted" aria-live="polite">{{ ready ? countLabel : 'Loading…' }}</p>
      </div>
      <NuxtLink v-if="builds.length" to="/" class="btn-primary px-6">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
        New build
      </NuxtLink>
    </div>

    <div v-if="!ready" class="grid gap-6 sm:grid-cols-2 xl:grid-cols-3" aria-hidden="true">
      <div v-for="n in 3" :key="n" class="card h-[340px] animate-pulse" />
    </div>

    <ul v-else-if="builds.length" ref="listRef" class="grid gap-6 sm:grid-cols-2 xl:grid-cols-3" aria-label="Saved builds">
      <li v-for="b in builds" :key="b.id">
        <BuildCard :build="b" @load="load(b)" @compare="compare(b)" @remove="onRemove(b)" />
      </li>
    </ul>

    <div
      v-else
      class="flex min-h-[480px] flex-1 flex-col items-center justify-center gap-5 rounded-card border-[1.5px] border-dashed border-line p-12 text-center"
    >
      <svg width="220" height="170" viewBox="0 0 220 170" aria-hidden="true" class="text-ink-muted">
        <ellipse cx="110" cy="92" rx="104" ry="34" fill="none" stroke="var(--line)" stroke-width="2" stroke-dasharray="6 8" transform="rotate(-12 110 92)" />
        <path d="M86 52a24 24 0 0 1 48 0" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" />
        <rect x="60" y="52" width="100" height="66" rx="20" fill="var(--surface)" stroke="currentColor" stroke-width="2.5" />
        <circle cx="110" cy="85" r="21" fill="none" stroke="currentColor" stroke-width="2.5" stroke-dasharray="3 5" />
        <ellipse cx="110" cy="136" rx="54" ry="7" fill="var(--line)" opacity=".6" />
        <circle cx="196" cy="60" r="11" fill="#FF5A1F" />
        <path d="M196 55v10M191 60h10" stroke="#141416" stroke-width="2.2" stroke-linecap="round" />
      </svg>
      <div>
        <h2 class="text-[28px] font-bold leading-9 tracking-[-.02em]">No saved builds yet</h2>
        <p class="mx-auto mt-2 max-w-[420px] text-body text-ink-muted">Configure your Orbit, hit Save build, and it will wait for you here.</p>
      </div>
      <NuxtLink to="/" class="btn-primary">Create your first build</NuxtLink>
    </div>
  </div>
</template>
