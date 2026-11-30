<script setup lang="ts">
/**
 * The WebGL canvas. Loaded lazily (client-only) by <StageShell>, so three.js and
 * TresJS stay out of the critical path for first paint.
 */
import { TresCanvas } from '@tresjs/core'
import { ContactShadows, OrbitControls } from '@tresjs/cientos'
import { ACESFilmicToneMapping, PCFSoftShadowMap, SRGBColorSpace } from 'three'
import { CAMERA_TARGET, type CameraPreset } from '~/composables/useCameraPresets'
import type { SpeakerConfig } from '~/utils/options'

const props = defineProps<{
  config: SpeakerConfig
  reducedMotion: boolean
  autoRotate: boolean
  cameraRequest: { preset: CameraPreset; nonce: number } | null
  initialPosition: [number, number, number]
}>()

const emit = defineEmits<{
  ready: []
  interact: []
  animating: [value: boolean]
}>()

const animating = ref(false)
function onAnimating(v: boolean) {
  animating.value = v
  emit('animating', v)
}
</script>

<template>
  <TresCanvas
    alpha
    shadows
    :shadow-map-type="PCFSoftShadowMap"
    :tone-mapping="ACESFilmicToneMapping"
    :tone-mapping-exposure="1.05"
    :output-color-space="SRGBColorSpace"
    :dpr="[1, 2]"
    @ready="emit('ready')"
  >
    <TresPerspectiveCamera :position="initialPosition" :fov="35" :near="0.1" :far="100" :look-at="CAMERA_TARGET" />
    <OrbitControls
      make-default
      :target="CAMERA_TARGET"
      :enable-damping="!props.reducedMotion"
      :damping-factor="0.08"
      :enable-pan="false"
      :enable-rotate="!animating"
      :enable-zoom="!animating"
      :min-distance="4"
      :max-distance="10"
      :min-polar-angle="0.25"
      :max-polar-angle="Math.PI / 2 - 0.04"
      :auto-rotate="props.autoRotate && !animating"
      :auto-rotate-speed="0.7"
      @start="emit('interact')"
    />
    <SceneEnvironment />
    <SceneCameraRig :request="cameraRequest" :reduced-motion="reducedMotion" @animating="onAnimating" />
    <SceneCapture />
    <SceneSpeakerModel :config="config" :reduced-motion="reducedMotion" />
    <ContactShadows :position="[0, 0.001, 0]" :opacity="0.5" :blur="2.4" :scale="9" :far="2.5" :resolution="512" />
  </TresCanvas>
</template>
