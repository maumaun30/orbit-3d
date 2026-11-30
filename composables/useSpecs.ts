import type { SpecsResponse } from '~/types/specs'

/** Shared fetch of /api/specs — keyed so every page reuses the same payload. */
export function useSpecs() {
  return useFetch<SpecsResponse>('/api/specs', {
    key: 'specs',
    // Specs are a nice-to-have: don't block navigation/SSR on them.
    lazy: true,
    server: true,
  })
}
