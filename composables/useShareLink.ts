import { configToQuery, type SpeakerConfig } from '~/utils/options'

export function buildShareUrl(origin: string, config: SpeakerConfig, path = '/'): string {
  const params = new URLSearchParams(configToQuery(config))
  return `${origin.replace(/\/$/, '')}${path}?${params.toString()}`
}

/** Builds a shareable URL for the current config and copies it, with graceful fallbacks. */
export function useShareLink() {
  const store = useConfiguratorStore()
  const toast = useToast()
  const copied = ref(false)

  const url = computed(() => {
    const origin = import.meta.client ? window.location.origin : useRuntimeConfig().public.siteUrl
    return buildShareUrl(origin || '', store.config)
  })

  async function copy(): Promise<boolean> {
    let method: 'clipboard' | 'fallback' = 'clipboard'
    let ok = false
    try {
      await navigator.clipboard.writeText(url.value)
      ok = true
    } catch {
      method = 'fallback'
      ok = legacyCopy(url.value)
    }
    track({ event: 'share_click', method, config: store.summary })
    copied.value = ok
    toast.show(ok ? 'Link copied' : 'Couldn’t copy — the link is in your address bar', ok ? 'success' : 'error')
    if (ok) setTimeout(() => (copied.value = false), 2200)
    return ok
  }

  return { url, copied, copy }
}

function legacyCopy(text: string): boolean {
  try {
    const el = document.createElement('textarea')
    el.value = text
    el.setAttribute('readonly', '')
    el.style.position = 'fixed'
    el.style.opacity = '0'
    document.body.appendChild(el)
    el.select()
    const ok = document.execCommand('copy')
    el.remove()
    return ok
  } catch {
    return false
  }
}
