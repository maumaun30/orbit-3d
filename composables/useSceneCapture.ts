type CaptureFn = (width?: number) => string | null

// Registered by the in-canvas scene; module-level so it never ends up in SSR state.
const captureFn = shallowRef<CaptureFn | null>(null)

/** Bridge between the WebGL scene (which owns the renderer) and DOM UI that wants a thumbnail. */
export function useSceneCapture() {
  return {
    register(fn: CaptureFn) {
      captureFn.value = fn
    },
    unregister(fn: CaptureFn) {
      if (captureFn.value === fn) captureFn.value = null
    },
    /** JPEG data URL of the current frame, or null if no scene is mounted. */
    capture(width = 480): string | null {
      try {
        return captureFn.value?.(width) ?? null
      } catch {
        return null
      }
    },
  }
}
