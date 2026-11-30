/**
 * GTM-ready analytics. Pushes plain objects onto window.dataLayer; a GTM
 * container (if installed) picks them up. No-ops on the server.
 */
export type AnalyticsEvent =
  | { event: 'option_change'; option: string; value: string; price: number }
  | { event: 'share_click'; method: 'clipboard' | 'native' | 'fallback'; config: string }
  | { event: 'build_saved'; build_id: string; price: number; config: string }

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[]
  }
}

export function track(payload: AnalyticsEvent): void {
  if (typeof window === 'undefined') return
  window.dataLayer = window.dataLayer || []
  window.dataLayer.push({ ...payload })
}
