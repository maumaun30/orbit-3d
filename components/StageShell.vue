<script setup lang="ts">
/**
 * DOM shell around the 3D stage: skeleton while three.js loads, WebGL fallback,
 * camera-preset pills, auto-rotate state, hints. The heavy canvas is a Lazy
 * component inside <ClientOnly>, so it's split into its own chunk and never SSR'd.
 */
import type { CameraPresetId } from '~/composables/useCameraPresets'

const store = useConfiguratorStore()
const webgl = useWebGLSupport()
const reducedMotion = useReducedMotion()
const { presets, active, request, animating, goTo, clearActive, presetById } = useCameraPresets()

const ready = ref(false)
const userInteracted = ref(false)
// Slow auto-rotate until the user grabs the model (or never, with reduced motion).
const autoRotate = computed(() => !reducedMotion.value && !userInteracted.value)

const cameraRequest = computed(() =>
  request.value ? { preset: presetById(request.value.id), nonce: request.value.nonce } : null,
)
const initialPosition = presetById('front').position

function onInteract() {
  userInteracted.value = true
  clearActive()
}

function pick(id: CameraPresetId) {
  userInteracted.value = true
  goTo(id)
}

onMounted(() => {
  active.value = 'front'
  request.value = null
})

const modelLabel = computed(() => `Orbit One ${store.title}`)
</script>

<template>
  <section
    aria-label="3D product preview"
    class="stage-bg relative isolate h-full w-full overflow-hidden"
    :aria-busy="webgl === 'supported' && !ready"
  >
    <!-- Canvas -->
    <ClientOnly>
      <LazySceneSpeakerCanvas
        v-if="webgl === 'supported'"
        class="absolute inset-0 touch-none"
        :class="ready ? 'opacity-100' : 'opacity-0'"
        :style="{ transition: 'opacity .4s ease' }"
        :config="store.config"
        :reduced-motion="reducedMotion"
        :auto-rotate="autoRotate"
        :camera-request="cameraRequest"
        :initial-position="initialPosition"
        @ready="ready = true"
        @interact="onInteract"
        @animating="animating = $event"
      />
    </ClientOnly>

    <!-- Loading skeleton (SSR + until first frame) -->
    <div
      v-if="webgl !== 'unsupported' && !ready"
      class="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"
      role="status"
      aria-label="Loading 3D preview"
    >
      <div class="skel h-[44px] w-[140px] rounded-t-[32px] sm:h-[58px] sm:w-[190px]" />
      <div class="skel mt-1.5 h-[140px] w-[224px] rounded-[40px] sm:h-[194px] sm:w-[306px] sm:rounded-[54px]" />
      <div class="skel mt-4 h-[18px] w-[250px] rounded-[50%] opacity-60 sm:w-[340px]" />
      <p class="label-caps mt-7">Loading 3D preview…</p>
    </div>

    <!-- WebGL unsupported fallback -->
    <template v-if="webgl === 'unsupported'">
      <div class="absolute inset-0 flex items-center justify-center p-10 pt-24">
        <SpeakerIllustration :config="store.config" class="max-h-[420px] max-w-[560px]" />
      </div>
      <div
        role="status"
        class="absolute left-1/2 top-4 flex w-[calc(100%-32px)] max-w-[560px] -translate-x-1/2 items-start gap-3 rounded-btn bg-surface px-4 py-3 text-body-sm shadow-card sm:top-6"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FF5A1F" stroke-width="2" stroke-linecap="round" aria-hidden="true" class="mt-px shrink-0"><circle cx="12" cy="12" r="10" /><path d="M12 8v5M12 16.5v.5" /></svg>
        <span><strong class="font-semibold">3D preview isn’t supported in this browser.</strong> <span class="text-ink-muted">Showing a still image — your options still apply.</span></span>
      </div>
    </template>

    <!-- Camera presets -->
    <div
      v-if="webgl === 'supported'"
      role="group"
      aria-label="Camera presets"
      class="glass absolute left-1/2 top-16 z-10 flex -translate-x-1/2 gap-0.5 rounded-full p-1 shadow-sm transition-opacity sm:top-6 sm:gap-1"
      :class="ready ? 'opacity-100' : 'pointer-events-none opacity-0'"
    >
      <button
        v-for="p in presets"
        :key="p.id"
        type="button"
        :aria-pressed="active === p.id"
        class="h-9 rounded-full px-4 text-[13px] font-semibold transition-colors sm:h-10 sm:px-5 sm:text-body-sm"
        :class="active === p.id ? 'bg-accent text-accent-on' : 'text-ink hover:bg-surface-2'"
        @click="pick(p.id)"
      >
        {{ p.label }}
      </button>
    </div>

    <!-- Hints -->
    <div
      v-if="webgl === 'supported' && ready"
      class="glass pointer-events-none absolute bottom-10 left-4 flex items-center gap-2 rounded-full px-3.5 py-2 text-[13px] text-ink-muted sm:bottom-6 sm:left-6"
      aria-hidden="true"
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 0 1 15.5-6.2L21 8" /><path d="M21 3v5h-5" /><path d="M21 12a9 9 0 0 1-15.5 6.2L3 16" /><path d="M3 21v-5h5" /></svg>
      <span>Drag to rotate<span class="hidden sm:inline"> · scroll to zoom</span></span>
    </div>
    <p class="absolute bottom-6 right-6 hidden text-[13px] text-ink-muted lg:block" aria-live="polite">
      {{ modelLabel }}
    </p>
  </section>
</template>

<style scoped>
@keyframes shimmer {
  0% { background-position: -400px 0; }
  100% { background-position: 400px 0; }
}
.skel {
  background-image: linear-gradient(90deg, rgb(128 128 128 / .14) 0, rgb(128 128 128 / .26) 50%, rgb(128 128 128 / .14) 100%);
  background-size: 800px 100%;
  animation: shimmer 1.4s linear infinite;
}
</style>
