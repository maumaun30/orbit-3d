<script setup lang="ts">
/** Registers a thumbnail grabber that renders one fresh frame and downsizes it. */
import { useTres } from '@tresjs/core'

const { renderer, scene, camera } = useTres()
const { register, unregister } = useSceneCapture()

function capture(width = 480): string | null {
  const r = renderer.value
  const cam = camera.value
  if (!r || !cam) return null
  // Render synchronously so the drawing buffer is valid without preserveDrawingBuffer.
  r.render(scene.value, cam)
  const src = r.domElement
  // Centre crop (16:10, 70% of the frame height) so the speaker fills the thumbnail.
  const ch = Math.min(src.height * 0.7, (src.width * 10) / 16)
  const cw = (ch * 16) / 10
  const out = document.createElement('canvas')
  out.width = width
  out.height = Math.round((width * 10) / 16)
  out.getContext('2d')!.drawImage(src, (src.width - cw) / 2, (src.height - ch) / 2, cw, ch, 0, 0, out.width, out.height)
  const webp = out.toDataURL('image/webp', 0.82)
  // Safari can't encode WebP and silently returns PNG — PNG keeps transparency, fine either way.
  return webp.startsWith('data:image/webp') ? webp : out.toDataURL('image/png')
}

onMounted(() => register(capture))
onBeforeUnmount(() => unregister(capture))
</script>

<template>
  <slot />
</template>
