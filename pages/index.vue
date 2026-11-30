<script setup lang="ts">
const store = useConfiguratorStore()
useConfigUrlSync()

const { copy } = useShareLink()
const { save } = useSavedBuilds()
const { capture } = useSceneCapture()
const toast = useToast()

const saving = ref(false)
async function onSave() {
  saving.value = true
  // Let the button state paint before the synchronous WebGL readback.
  await nextTick()
  const build = save(store.config, capture(480))
  saving.value = false
  toast.show(build ? 'Build saved' : 'Storage is full or unavailable — build not saved', build ? 'success' : 'error')
}

useSeoMeta({
  title: 'Configure Orbit One',
  description: 'Design your Orbit One wireless speaker in 3D: pick a colour, grille, handle and size, see the price live and share your build.',
  ogTitle: () => `Orbit One — ${store.title}`,
  ogDescription: () => `${store.summary} · ${formatPrice(store.price)}`,
})

const siteUrl = useRuntimeConfig().public.siteUrl
useJsonLd(() => ({
  '@context': 'https://schema.org',
  '@type': 'Product',
  name: 'Orbit One',
  description: `Portable 360° wireless speaker, configured as: ${store.summary}.`,
  image: `${siteUrl}/og-image.png`,
  brand: { '@type': 'Brand', name: 'Orbit' },
  offers: {
    '@type': 'Offer',
    priceCurrency: 'USD',
    price: store.price.toFixed(2),
    availability: 'https://schema.org/InStock',
    url: `${siteUrl}/?${new URLSearchParams(store.query).toString()}`,
  },
}))
</script>

<template>
  <div class="flex flex-1 flex-col lg:h-[calc(100dvh-72px)] lg:min-h-[520px] lg:flex-none lg:flex-row lg:gap-6 lg:px-10 lg:pb-10 lg:pt-2">
    <!-- Stage: full-bleed on mobile, card on desktop -->
    <div class="-mt-14 h-[56dvh] min-h-[360px] shrink-0 sm:-mt-[72px] lg:mt-0 lg:h-auto lg:min-h-0 lg:flex-[65_1_0] lg:overflow-hidden lg:rounded-card lg:shadow-card">
      <StageShell />
    </div>

    <!-- Options: bottom sheet on mobile, side panel on desktop -->
    <aside
      aria-labelledby="product-title"
      class="relative z-10 -mt-6 flex flex-1 flex-col rounded-t-sheet bg-surface shadow-sheet lg:mt-0 lg:min-w-[380px] lg:flex-[35_1_0] lg:overflow-hidden lg:rounded-card lg:shadow-card"
    >
      <div class="flex flex-1 flex-col gap-6 px-5 pb-6 pt-6 lg:min-h-0 lg:overflow-y-auto lg:px-7 lg:pt-7">
        <span class="mx-auto -mt-3 mb-0 block h-[5px] w-10 rounded-full bg-line lg:hidden" aria-hidden="true" />
        <div>
          <h1 id="product-title" class="text-h3 tracking-[-.02em] lg:text-h2">Orbit One</h1>
          <p class="mt-1 text-body text-ink-muted">360° sound in a shape that goes anywhere.</p>
        </div>
        <OptionsPanel />
        <SpecStrip :size="store.size" />
      </div>

      <!-- Price bar: sticky on mobile so Save is always reachable -->
      <div class="sticky bottom-0 z-10 flex items-center justify-between gap-4 border-t border-line bg-surface px-5 pb-[max(16px,env(safe-area-inset-bottom))] pt-3.5 lg:static lg:px-7 lg:py-[18px]">
        <div class="min-w-0">
          <div class="label-caps">Total</div>
          <div class="text-[26px] font-bold leading-8 tracking-[-.02em] lg:text-h2">
            <AnimatedPrice :value="store.price" />
          </div>
        </div>
        <div class="flex gap-2">
          <button type="button" class="btn-icon h-12 w-12 lg:h-[52px] lg:w-[52px]" aria-label="Copy share link" title="Copy share link" @click="copy">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></svg>
          </button>
          <button type="button" class="btn-primary h-12 px-6 lg:h-[52px] lg:px-7" :disabled="saving" @click="onSave">
            Save build
          </button>
        </div>
      </div>
    </aside>
  </div>
</template>
