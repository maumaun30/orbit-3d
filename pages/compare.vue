<script setup lang="ts">
import type { SavedBuild } from '~/composables/useSavedBuilds'
import { configToQuery, findOption, formatPrice, formatPriceDelta } from '~/utils/options'

const route = useRoute()
const router = useRouter()
const store = useConfiguratorStore()
const { builds, ready, byId } = useSavedBuilds()
const { data: specs, status: specsStatus, error: specsError, refresh: refreshSpecs } = useSpecs()

const pickA = computed({
  get: () => (route.query.a as string) || builds.value[0]?.id || '',
  set: (a) => router.replace({ query: { ...route.query, a } }),
})
const pickB = computed({
  get: () => (route.query.b as string) || builds.value.find((b) => b.id !== pickA.value)?.id || '',
  set: (b) => router.replace({ query: { ...route.query, b } }),
})
const A = computed(() => byId(pickA.value))
const B = computed(() => byId(pickB.value))
const diffOnly = ref(false)

const priceDiff = computed(() => (A.value && B.value ? A.value.price - B.value.price : 0))

interface Row {
  label: string
  a: string
  b: string
  swatch?: [string, string]
  emphasis?: boolean
}

const rows = computed<Row[]>(() => {
  const a = A.value
  const b = B.value
  if (!a || !b) return []
  const opt = (x: SavedBuild, k: 'grille' | 'handle' | 'size') => findOption(k, x.config[k] as never).name
  const spec = (x: SavedBuild, k: keyof NonNullable<typeof specs.value>['sizes']['mini']) =>
    specs.value?.sizes[x.config.size]?.[k] ?? (specsError.value ? '—' : '…')
  const color = (x: SavedBuild) => findOption('color', x.config.color)
  return [
    { label: 'Body color', a: color(a).name, b: color(b).name, swatch: [color(a).hex, color(b).hex] },
    { label: 'Grille', a: opt(a, 'grille'), b: opt(b, 'grille') },
    { label: 'Handle', a: opt(a, 'handle'), b: opt(b, 'handle') },
    { label: 'Size', a: opt(a, 'size'), b: opt(b, 'size') },
    { label: 'Dimensions', a: spec(a, 'dimensions'), b: spec(b, 'dimensions') },
    { label: 'Battery', a: spec(a, 'battery'), b: spec(b, 'battery') },
    { label: 'Weight', a: spec(a, 'weight'), b: spec(b, 'weight') },
    { label: 'Output', a: spec(a, 'output'), b: spec(b, 'output') },
    { label: 'Drivers', a: spec(a, 'drivers'), b: spec(b, 'drivers') },
    { label: 'Waterproof', a: spec(a, 'waterproof'), b: spec(b, 'waterproof') },
    { label: 'Price', a: formatPrice(a.price), b: formatPrice(b.price), emphasis: true },
  ]
})
const visibleRows = computed(() => (diffOnly.value ? rows.value.filter((r) => r.a !== r.b) : rows.value))

function badge(self: SavedBuild | null, other: SavedBuild | null) {
  if (!self || !other) return null
  const d = self.price - other.price
  if (d === 0) return { text: 'Same price', strong: false }
  return { text: formatPriceDelta(d), strong: d > 0 }
}

function load(b: SavedBuild) {
  store.load(b.config)
  navigateTo({ path: '/', query: configToQuery(b.config) })
}

useSeoMeta({
  title: 'Compare builds',
  description: 'Compare two saved Orbit One speaker builds side by side: specs, options and the price difference.',
  ogTitle: 'Compare builds · Orbit',
})

const siteUrl = useRuntimeConfig().public.siteUrl
useJsonLd(() => ({
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  name: 'Compare builds',
  description: 'Compare two saved Orbit One speaker builds side by side.',
  url: `${siteUrl}/compare`,
  isPartOf: { '@type': 'WebSite', name: 'Orbit', url: siteUrl || '/' },
}))
</script>

<template>
  <div class="flex flex-1 flex-col gap-7 px-4 pb-12 pt-4 sm:px-10 sm:pt-6">
    <div class="flex flex-wrap items-end justify-between gap-6">
      <div>
        <h1 class="text-[36px] font-bold leading-[44px] tracking-[-.03em] sm:text-display">Compare builds</h1>
        <p class="mt-2 text-body text-ink-muted">
          <template v-if="A && B && priceDiff !== 0">
            {{ (priceDiff > 0 ? A : B).title }} costs <strong class="font-semibold text-ink">{{ formatPrice(Math.abs(priceDiff)) }} more</strong>. Rows that differ are highlighted.
          </template>
          <template v-else>Rows that differ are highlighted.</template>
        </p>
      </div>
      <button
        v-if="builds.length >= 2"
        type="button"
        role="switch"
        :aria-checked="diffOnly"
        class="flex h-11 items-center gap-3 rounded-full border border-line bg-surface pl-4 pr-1.5 text-body-sm font-semibold transition-colors hover:border-accent"
        @click="diffOnly = !diffOnly"
      >
        Show differences only
        <span class="relative h-6 w-10 rounded-full transition-colors" :class="diffOnly ? 'bg-accent' : 'bg-line'" aria-hidden="true">
          <span class="absolute top-[3px] h-[18px] w-[18px] rounded-full bg-white shadow transition-[left]" :class="diffOnly ? 'left-[19px]' : 'left-[3px]'" />
        </span>
      </button>
    </div>

    <div v-if="!ready" class="card h-[480px] animate-pulse" aria-hidden="true" />

    <div
      v-else-if="builds.length < 2"
      class="flex min-h-[420px] flex-col items-center justify-center gap-4 rounded-card border-[1.5px] border-dashed border-line p-10 text-center"
    >
      <h2 class="text-[28px] font-bold leading-9 tracking-[-.02em]">Save two builds to compare</h2>
      <p class="max-w-[440px] text-body text-ink-muted">
        You have {{ builds.length }} saved build{{ builds.length === 1 ? '' : 's' }}. Try a different size or grille in the configurator, save it, and come back.
      </p>
      <NuxtLink to="/" class="btn-primary">Open configurator</NuxtLink>
    </div>

    <section v-else aria-label="Comparison" class="card overflow-hidden">
      <div v-if="specsError" role="alert" class="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-accent-tint px-5 py-3 text-body-sm sm:px-7">
        <span>Couldn’t load product specs. Options and prices are still accurate.</span>
        <button type="button" class="btn-secondary h-9" @click="() => refreshSpecs()">Retry</button>
      </div>
      <table class="w-full table-fixed border-collapse text-left" :aria-busy="specsStatus === 'pending'">
        <caption class="sr-only">Build A versus build B</caption>
        <colgroup>
          <col class="w-[96px] sm:w-[240px]" />
          <col />
          <col />
        </colgroup>
        <thead>
          <tr>
            <td class="border-b border-line px-3 py-5 align-bottom sm:px-7 sm:py-6"><span class="label-caps max-sm:sr-only">Builds</span></td>
            <th
              v-for="col in [{ key: 'a', model: pickA, build: A, other: B }, { key: 'b', model: pickB, build: B, other: A }]"
              :key="col.key"
              scope="col"
              class="border-b border-l border-line px-3 py-5 align-top font-normal sm:px-7 sm:py-6"
            >
              <div class="flex flex-col gap-4">
                <div class="flex flex-col gap-1.5">
                  <label :for="`pick-${col.key}`" class="label-caps">Build {{ col.key.toUpperCase() }}</label>
                  <select
                    :id="`pick-${col.key}`"
                    class="h-12 w-full truncate rounded-chip border border-line bg-surface px-3 text-[15px] font-semibold text-ink hover:border-accent"
                    :value="col.model"
                    @change="(e) => (col.key === 'a' ? (pickA = (e.target as HTMLSelectElement).value) : (pickB = (e.target as HTMLSelectElement).value))"
                  >
                    <option v-for="b in builds" :key="b.id" :value="b.id">{{ b.title }} · {{ formatPrice(b.price) }}</option>
                  </select>
                </div>
                <div class="stage-bg flex h-[120px] items-center justify-center rounded-btn sm:h-[190px]">
                  <template v-if="col.build">
                    <img v-if="col.build.thumbnail" :src="col.build.thumbnail" :alt="`${col.build.title} speaker`" class="h-full w-full object-contain" />
                    <SpeakerIllustration v-else :config="col.build.config" class="h-full" />
                  </template>
                </div>
                <div v-if="col.build" class="flex flex-wrap items-center justify-between gap-2">
                  <div class="text-h3 tracking-[-.02em] sm:text-h2">{{ formatPrice(col.build.price) }}</div>
                  <span
                    v-if="badge(col.build, col.other)"
                    class="flex h-[30px] items-center rounded-full px-3 text-[13px] font-bold"
                    :class="badge(col.build, col.other)!.strong ? 'bg-accent text-accent-on' : 'bg-surface-2 text-ink'"
                  >
                    {{ badge(col.build, col.other)!.text }}
                  </span>
                </div>
              </div>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="r in visibleRows" :key="r.label" :class="r.a !== r.b ? 'bg-accent-tint' : ''">
            <th scope="row" class="border-b border-line px-3 py-3.5 align-middle sm:px-7">
              <span class="flex flex-wrap items-center justify-between gap-2">
                <span class="text-body-sm font-semibold text-ink-muted sm:text-ink">{{ r.label }}</span>
                <span v-if="r.a !== r.b" class="hidden h-[22px] items-center rounded-full bg-accent px-2 text-[11px] font-bold uppercase tracking-[.06em] text-accent-on sm:flex">Differs</span>
              </span>
            </th>
            <td
              v-for="(v, i) in [r.a, r.b]"
              :key="i"
              class="border-b border-l border-line px-3 py-3.5 text-body-sm sm:px-7 sm:text-[15px]"
              :class="r.emphasis || r.a !== r.b ? 'font-semibold' : ''"
            >
              <span class="flex items-center gap-2.5">
                <span v-if="r.swatch" class="h-4 w-4 shrink-0 rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/.15)]" :style="{ background: r.swatch[i] }" />
                {{ v }}
              </span>
            </td>
          </tr>
          <tr v-if="diffOnly && !visibleRows.length">
            <td colspan="3" class="px-7 py-10 text-center text-ink-muted">These builds are identical.</td>
          </tr>
          <tr>
            <th scope="row" class="px-3 py-5 sm:px-7"><span class="label-caps">Actions</span></th>
            <td v-for="b in [A, B]" :key="b?.id" class="border-l border-line px-3 py-5 sm:px-7">
              <button v-if="b" type="button" class="btn-primary h-12 w-full px-4 text-[15px] sm:w-auto" @click="load(b)">
                Load<span class="max-sm:sr-only"> build</span>
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </section>
  </div>
</template>
