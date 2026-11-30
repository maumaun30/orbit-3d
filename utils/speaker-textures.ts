import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three'

/**
 * Procedural grille textures drawn on a 2D canvas — no image downloads.
 * Client-only (they need `document`).
 */
function makeCanvas(size: number) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  return { canvas, ctx: canvas.getContext('2d')! }
}

function toTexture(canvas: HTMLCanvasElement, repeat: number, color = true) {
  const tex = new CanvasTexture(canvas)
  tex.wrapS = tex.wrapT = RepeatWrapping
  tex.repeat.set(repeat, repeat)
  tex.anisotropy = 4
  if (color) tex.colorSpace = SRGBColorSpace
  return tex
}

/** Tight knit: dark base with alternating light/dark threads. */
export function createFabricTextures() {
  const size = 128
  const { canvas, ctx } = makeCanvas(size)
  ctx.fillStyle = '#2B2B2F'
  ctx.fillRect(0, 0, size, size)
  const step = 4
  for (let y = 0; y < size; y += step) {
    for (let x = 0; x < size; x += step) {
      const odd = ((x + y) / step) % 2 === 0
      ctx.fillStyle = odd ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.22)'
      ctx.fillRect(x, y, step - 1, step - 1)
    }
  }
  const bump = makeCanvas(size)
  bump.ctx.drawImage(canvas, 0, 0)
  return { map: toTexture(canvas, 6), bumpMap: toTexture(bump.canvas, 6, false) }
}

/** Perforated metal: brushed light base with a hex grid of holes. */
export function createMetalTextures() {
  const size = 128
  const { canvas, ctx } = makeCanvas(size)
  ctx.fillStyle = '#C9CCD1'
  ctx.fillRect(0, 0, size, size)
  for (let y = 0; y < size; y += 2) {
    ctx.fillStyle = `rgba(255,255,255,${0.04 + Math.random() * 0.06})`
    ctx.fillRect(0, y, size, 1)
  }
  const gap = 16
  ctx.fillStyle = '#1C1C20'
  for (let row = 0; row <= size / gap; row++) {
    for (let col = 0; col <= size / gap; col++) {
      const x = col * gap + (row % 2 ? gap / 2 : 0)
      const y = row * gap
      ctx.beginPath()
      ctx.arc(x, y, 4.2, 0, Math.PI * 2)
      ctx.fill()
    }
  }
  const bump = makeCanvas(size)
  bump.ctx.drawImage(canvas, 0, 0)
  return { map: toTexture(canvas, 5), bumpMap: toTexture(bump.canvas, 5, false) }
}
