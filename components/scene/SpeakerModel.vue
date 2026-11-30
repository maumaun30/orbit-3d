<script setup lang="ts">
/**
 * Procedural speaker built from Three.js primitives. Option changes set *targets*;
 * the render loop lerps the live values toward them (colour, scale, grille finish,
 * handle pop-in) so every change animates — or snaps when reduced motion is on.
 */
import { useLoop } from '@tresjs/core'
import {
  Color,
  CylinderGeometry,
  MeshStandardMaterial,
  TorusGeometry,
  type Group,
  type Texture,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { findOption, type HandleId, type SpeakerConfig } from '~/utils/options'
import { createFabricTextures, createMetalTextures } from '~/utils/speaker-textures'

const props = defineProps<{ config: SpeakerConfig; reducedMotion: boolean }>()

// Dimensions at scale 1 (scene units ≈ 10 cm).
const W = 2
const H = 1.25
const D = 0.78
const GRILLE_R = 0.4
const HANDLE_R = 0.62

// ---- geometry (shared, created once) --------------------------------------
const bodyGeo = new RoundedBoxGeometry(W, H, D, 6, 0.22)
const grilleGeo = new CylinderGeometry(GRILLE_R, GRILLE_R, 0.04, 72)
const trimGeo = new TorusGeometry(GRILLE_R + 0.015, 0.022, 16, 96)
const capGeo = new CylinderGeometry(0.07, 0.07, 0.05, 40)
const radiatorGeo = new CylinderGeometry(0.3, 0.3, 0.03, 64)
const surroundGeo = new TorusGeometry(0.33, 0.035, 16, 80)
const buttonGeo = new CylinderGeometry(0.055, 0.055, 0.04, 32)
const portGeo = new RoundedBoxGeometry(0.42, 0.1, 0.06, 3, 0.04)
const handleGeo = new TorusGeometry(HANDLE_R, 0.055, 20, 64, Math.PI)
const mountGeo = new CylinderGeometry(0.085, 0.1, 0.08, 32)

// ---- materials -------------------------------------------------------------
const bodyMat = new MeshStandardMaterial({ roughness: 0.55, metalness: 0.05 })
const grilleMat = new MeshStandardMaterial({ bumpScale: 0.6 })
const trimMat = new MeshStandardMaterial({ color: '#1A1A1D', roughness: 0.4, metalness: 0.6 })
const capMat = new MeshStandardMaterial({ color: '#FF5A1F', roughness: 0.35, metalness: 0.2 })
const rubberMat = new MeshStandardMaterial({ color: '#202024', roughness: 0.85 })
const radiatorMat = new MeshStandardMaterial({ color: '#2A2A2E', roughness: 0.5, metalness: 0.4 })
const handleMat = new MeshStandardMaterial()
const mountMat = new MeshStandardMaterial({ color: '#1F1F23', roughness: 0.5, metalness: 0.5 })

let textures: Record<'fabric' | 'metal', { map: Texture; bumpMap: Texture }> | null = null
if (import.meta.client) {
  textures = { fabric: createFabricTextures(), metal: createMetalTextures() }
}

// ---- animated targets ------------------------------------------------------
const group = shallowRef<Group>()
const targetColor = new Color()
const targetGrille = { roughness: 0.9, metalness: 0 }
let targetScale = 1
let targetHandleScale = 1
// Keep showing the outgoing handle's material while it shrinks away.
const shownHandle = ref<Exclude<HandleId, 'none'>>('leather')
const handleScale = ref(1)

function applyGrilleTextures(id: SpeakerConfig['grille']) {
  if (!textures) return
  grilleMat.map = textures[id].map
  grilleMat.bumpMap = textures[id].bumpMap
  grilleMat.needsUpdate = true
}

function applyHandleMaterial(id: Exclude<HandleId, 'none'>) {
  const h = findOption('handle', id) as { hex: string; roughness: number; metalness: number }
  handleMat.color.set(h.hex)
  handleMat.roughness = h.roughness
  handleMat.metalness = h.metalness
}

function syncTargets(snap: boolean) {
  const c = props.config
  targetColor.set(findOption('color', c.color).hex)
  const g = findOption('grille', c.grille)
  targetGrille.roughness = g.roughness
  targetGrille.metalness = g.metalness
  applyGrilleTextures(c.grille)
  targetScale = findOption('size', c.size).scale
  targetHandleScale = c.handle === 'none' ? 0 : 1
  if (c.handle !== 'none') {
    shownHandle.value = c.handle
    applyHandleMaterial(c.handle)
  }
  if (snap) {
    bodyMat.color.copy(targetColor)
    grilleMat.roughness = targetGrille.roughness
    grilleMat.metalness = targetGrille.metalness
    group.value?.scale.setScalar(targetScale)
    handleScale.value = targetHandleScale
  }
}

syncTargets(true)
watch(() => ({ ...props.config }), () => syncTargets(props.reducedMotion))
watch(group, (g) => g?.scale.setScalar(targetScale))

const { onBeforeRender } = useLoop()
onBeforeRender(({ delta, invalidate }) => {
  if (props.reducedMotion) return
  // Frame-rate independent exponential smoothing.
  const k = 1 - Math.exp(-delta * 9)
  let moving = false
  if (!bodyMat.color.equals(targetColor)) {
    bodyMat.color.lerp(targetColor, k)
    moving = true
  }
  grilleMat.roughness += (targetGrille.roughness - grilleMat.roughness) * k
  grilleMat.metalness += (targetGrille.metalness - grilleMat.metalness) * k
  const g = group.value
  if (g && Math.abs(g.scale.x - targetScale) > 1e-4) {
    g.scale.setScalar(g.scale.x + (targetScale - g.scale.x) * k)
    moving = true
  }
  if (Math.abs(handleScale.value - targetHandleScale) > 1e-3) {
    handleScale.value += (targetHandleScale - handleScale.value) * k
    moving = true
  } else {
    handleScale.value = targetHandleScale
  }
  if (moving) invalidate()
})

onBeforeUnmount(() => {
  ;[bodyGeo, grilleGeo, trimGeo, capGeo, radiatorGeo, surroundGeo, buttonGeo, portGeo, handleGeo, mountGeo].forEach((g) =>
    g.dispose(),
  )
  ;[bodyMat, grilleMat, trimMat, capMat, rubberMat, radiatorMat, handleMat, mountMat].forEach((m) => m.dispose())
  if (textures) Object.values(textures).forEach((t) => (t.map.dispose(), t.bumpMap.dispose()))
})

const halfPi = Math.PI / 2
</script>

<template>
  <TresGroup ref="group" name="speaker">
    <!-- Body -->
    <TresMesh :geometry="bodyGeo" :material="bodyMat" :position="[0, H / 2, 0]" cast-shadow receive-shadow />

    <!-- Front: grille, trim ring, centre cap -->
    <TresGroup :position="[0, H / 2, D / 2]">
      <TresMesh :geometry="grilleGeo" :material="grilleMat" :rotation="[halfPi, 0, 0]" :position="[0, 0, 0.01]" />
      <TresMesh :geometry="trimGeo" :material="trimMat" :position="[0, 0, 0.025]" />
      <TresMesh :geometry="capGeo" :material="capMat" :rotation="[halfPi, 0, 0]" :position="[0, 0, 0.045]" />
    </TresGroup>

    <!-- Back: passive radiator driver + bass port -->
    <TresGroup :position="[0, H / 2 + 0.06, -D / 2]">
      <TresMesh :geometry="radiatorGeo" :material="radiatorMat" :rotation="[halfPi, 0, 0]" :position="[0, 0, -0.005]" />
      <TresMesh :geometry="surroundGeo" :material="rubberMat" :position="[0, 0, -0.01]" />
      <TresMesh :geometry="portGeo" :material="rubberMat" :position="[0, -0.46, -0.005]" />
    </TresGroup>

    <!-- Top controls -->
    <TresMesh
      v-for="x in [-0.26, 0, 0.26]"
      :key="x"
      :geometry="buttonGeo"
      :material="rubberMat"
      :position="[x, H + 0.012, 0.12]"
    />

    <!-- Handle (scales in/out) -->
    <TresGroup :position="[0, H - 0.02, 0]" :scale="[1, Math.max(handleScale, 0.0001), 1]" :visible="handleScale > 0.01">
      <TresMesh :geometry="handleGeo" :material="handleMat" cast-shadow />
      <TresMesh :geometry="mountGeo" :material="mountMat" :position="[-HANDLE_R, 0.02, 0]" />
      <TresMesh :geometry="mountGeo" :material="mountMat" :position="[HANDLE_R, 0.02, 0]" />
    </TresGroup>
  </TresGroup>
</template>
