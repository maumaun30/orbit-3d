<script setup lang="ts">
/**
 * Owns camera animation. Presets animate along the orbit sphere (spherical
 * interpolation), so Front → Back swings around the speaker instead of
 * cutting through it. Reduced motion jumps straight to the preset.
 */
import { useLoop, useTres } from '@tresjs/core'
import { Spherical, Vector3 } from 'three'
import { CAMERA_TARGET, easeInOutCubic, type CameraPreset } from '~/composables/useCameraPresets'

const props = defineProps<{
  request: { preset: CameraPreset; nonce: number } | null
  reducedMotion: boolean
}>()
const emit = defineEmits<{ animating: [value: boolean] }>()

const { camera, controls, invalidate } = useTres()
const target = new Vector3(...CAMERA_TARGET)
const DURATION = 0.9

let anim: { from: Spherical; to: Spherical; t: number } | null = null

function toSpherical(v: Vector3) {
  return new Spherical().setFromVector3(v.clone().sub(target))
}

watch(
  () => props.request?.nonce,
  () => {
    const cam = camera.value
    const req = props.request
    if (!cam || !req) return
    const to = toSpherical(new Vector3(...req.preset.position))
    if (props.reducedMotion) {
      cam.position.setFromSpherical(to).add(target)
      cam.lookAt(target)
      ;(controls.value as unknown as { update?: () => void })?.update?.()
      invalidate()
      return
    }
    const from = toSpherical(cam.position)
    // Take the short way round.
    let dTheta = to.theta - from.theta
    if (dTheta > Math.PI) dTheta -= Math.PI * 2
    if (dTheta < -Math.PI) dTheta += Math.PI * 2
    to.theta = from.theta + dTheta
    anim = { from, to, t: 0 }
    emit('animating', true)
  },
)

// Aim at the speaker as soon as camera + controls exist (OrbitControls only
// re-targets on its first update, which never comes with auto-rotate off).
watch(
  [camera, controls],
  ([cam, ctrl]) => {
    if (!cam) return
    cam.lookAt(target)
    const c = ctrl as unknown as { target?: Vector3; update?: () => void } | null
    c?.target?.copy(target)
    c?.update?.()
    invalidate()
  },
  { immediate: true },
)

const tmp = new Spherical()
const { onBeforeRender } = useLoop()
onBeforeRender(({ delta }) => {
  const cam = camera.value
  if (!anim || !cam) return
  anim.t = Math.min(1, anim.t + delta / DURATION)
  const e = easeInOutCubic(anim.t)
  tmp.set(
    anim.from.radius + (anim.to.radius - anim.from.radius) * e,
    anim.from.phi + (anim.to.phi - anim.from.phi) * e,
    anim.from.theta + (anim.to.theta - anim.from.theta) * e,
  )
  cam.position.setFromSpherical(tmp).add(target)
  cam.lookAt(target)
  ;(controls.value as unknown as { update?: () => void })?.update?.()
  if (anim.t >= 1) {
    anim = null
    emit('animating', false)
  }
})
</script>

<template>
  <slot />
</template>
