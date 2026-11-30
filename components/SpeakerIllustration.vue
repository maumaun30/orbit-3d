<script setup lang="ts">
/**
 * Flat SVG speaker that reflects a config. Used as the WebGL-unsupported fallback
 * image and as the thumbnail when a saved build has no captured frame.
 */
import { findOption, type SpeakerConfig } from '~/utils/options'

const props = withDefaults(defineProps<{ config: SpeakerConfig; label?: string }>(), { label: '' })

const color = computed(() => findOption('color', props.config.color).hex)
const scale = computed(() => findOption('size', props.config.size).scale)
const handle = computed(() => props.config.handle)
const handleColor = computed(() => (handle.value === 'leather' ? '#6E4B34' : '#C5C8CD'))
const metal = computed(() => props.config.grille === 'metal')
const uid = useId()
const ariaLabel = computed(
  () => props.label || `Orbit One speaker, ${findOption('color', props.config.color).name}, front view`,
)
</script>

<template>
  <svg viewBox="0 0 400 300" role="img" :aria-label="ariaLabel" class="h-full w-full">
    <defs>
      <radialGradient :id="`floor-${uid}`">
        <stop offset="0" stop-color="#000" stop-opacity=".28" />
        <stop offset="1" stop-color="#000" stop-opacity="0" />
      </radialGradient>
      <linearGradient :id="`shade-${uid}`" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#fff" stop-opacity=".22" />
        <stop offset=".5" stop-color="#fff" stop-opacity="0" />
        <stop offset="1" stop-color="#000" stop-opacity=".22" />
      </linearGradient>
      <pattern :id="`fabric-${uid}`" width="5" height="5" patternUnits="userSpaceOnUse">
        <rect width="5" height="5" fill="#2B2B2F" />
        <circle cx="2.5" cy="2.5" r="1" fill="#fff" fill-opacity=".2" />
      </pattern>
      <pattern :id="`metal-${uid}`" width="7" height="7" patternUnits="userSpaceOnUse">
        <rect width="7" height="7" fill="#C9CCD1" />
        <circle cx="3.5" cy="3.5" r="1.7" fill="#1C1C20" />
      </pattern>
    </defs>
    <g :transform="`translate(200 250) scale(${scale}) translate(-200 -250)`" class="transition-transform duration-300">
      <ellipse cx="200" cy="252" rx="170" ry="14" :fill="`url(#floor-${uid})`" />
      <path
        v-if="handle !== 'none'"
        d="M138 118 A62 62 0 0 1 262 118"
        fill="none"
        :stroke="handleColor"
        stroke-width="11"
        stroke-linecap="round"
      />
      <rect x="100" y="115" width="200" height="130" rx="30" :fill="color" class="transition-[fill] duration-300" />
      <rect x="100" y="115" width="200" height="130" rx="30" :fill="`url(#shade-${uid})`" />
      <circle cx="200" cy="180" r="44" fill="#1A1A1D" />
      <circle cx="200" cy="180" r="40" :fill="metal ? `url(#metal-${uid})` : `url(#fabric-${uid})`" />
      <circle cx="200" cy="180" r="7" fill="#FF5A1F" />
    </g>
  </svg>
</template>
