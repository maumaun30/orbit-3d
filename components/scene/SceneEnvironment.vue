<script setup lang="ts">
/** Soft studio IBL generated in-browser from RoomEnvironment — no HDR download. */
import { useTres } from '@tresjs/core'
import { PMREMGenerator } from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

const { renderer, scene } = useTres()

let disposeEnv: (() => void) | undefined
watch(
  renderer,
  (r) => {
    if (!r || disposeEnv) return
    const pmrem = new PMREMGenerator(r)
    const room = new RoomEnvironment()
    const env = pmrem.fromScene(room, 0.04).texture
    scene.value.environment = env
    // three r163+: soften IBL so key light still shapes the form
    ;(scene.value as unknown as { environmentIntensity?: number }).environmentIntensity = 0.7
    disposeEnv = () => {
      env.dispose()
      pmrem.dispose()
      room.dispose?.()
    }
  },
  { immediate: true },
)

onBeforeUnmount(() => disposeEnv?.())
</script>

<template>
  <TresAmbientLight :intensity="0.25" />
  <TresDirectionalLight :position="[3, 5, 4]" :intensity="1.6" cast-shadow />
  <TresDirectionalLight :position="[-4, 3, -3]" :intensity="0.6" />
</template>
