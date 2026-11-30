import type { Vector3Tuple } from 'three'

export type CameraPresetId = 'front' | 'side' | 'back'

export interface CameraPreset {
  id: CameraPresetId
  label: string
  position: Vector3Tuple
}

export const CAMERA_TARGET: Vector3Tuple = [0, 0.95, 0]

export const CAMERA_PRESETS: readonly CameraPreset[] = [
  { id: 'front', label: 'Front', position: [0, 1.7, 6.4] },
  { id: 'side', label: 'Side', position: [6.4, 1.7, 0] },
  { id: 'back', label: 'Back', position: [0, 1.7, -6.4] },
]

export const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

/**
 * Shared camera-preset state. The UI calls `goTo()`; the in-canvas <SceneCameraRig>
 * watches `request` and runs the eased animation (it owns the camera + controls).
 * `active` clears as soon as the user drags, so the pill never lies about the view.
 */
export function useCameraPresets() {
  const active = useState<CameraPresetId | null>('camera-active', () => 'front')
  // Bumping `nonce` re-triggers an animation even when re-selecting the same preset.
  const request = useState<{ id: CameraPresetId; nonce: number } | null>('camera-request', () => null)
  const animating = useState('camera-animating', () => false)

  function goTo(id: CameraPresetId) {
    active.value = id
    request.value = { id, nonce: (request.value?.nonce ?? 0) + 1 }
  }

  function clearActive() {
    if (!animating.value) active.value = null
  }

  const presetById = (id: CameraPresetId) => CAMERA_PRESETS.find((p) => p.id === id)!

  return { presets: CAMERA_PRESETS, active, request, animating, goTo, clearActive, presetById }
}
