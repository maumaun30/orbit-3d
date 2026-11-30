export type WebGLStatus = 'pending' | 'supported' | 'unsupported'

/** Probes for WebGL once on the client. `?webgl=off` forces the fallback (handy for demos/QA). */
export function useWebGLSupport() {
  const status = useState<WebGLStatus>('webgl-status', () => 'pending')
  onMounted(() => {
    if (status.value !== 'pending') return
    try {
      if (new URLSearchParams(location.search).get('webgl') === 'off') throw new Error('forced off')
      const canvas = document.createElement('canvas')
      const gl = canvas.getContext('webgl2') || canvas.getContext('webgl')
      status.value = gl ? 'supported' : 'unsupported'
      ;(gl as WebGLRenderingContext | null)?.getExtension('WEBGL_lose_context')?.loseContext()
    } catch {
      status.value = 'unsupported'
    }
  })
  return status
}
