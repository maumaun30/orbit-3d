import type { SpecsResponse } from '~/types/specs'

/**
 * Product specs per size. Static data here, but shaped like a real CMS/PIM response
 * so the client handles it with proper loading/error states. `?fail=1` forces an
 * error for demoing the error UI.
 */
const SPECS: SpecsResponse = {
  model: 'Orbit One',
  updatedAt: '2026-11-01',
  sizes: {
    mini: {
      dimensions: '14 × 9 × 6 cm',
      weight: '0.48 kg',
      battery: '12 h',
      waterproof: 'IP67',
      drivers: '1 × 45 mm full-range, 1 passive radiator',
      output: '10 W',
      bluetooth: '5.3',
    },
    standard: {
      dimensions: '20 × 12 × 7.5 cm',
      weight: '0.92 kg',
      battery: '20 h',
      waterproof: 'IP67',
      drivers: '1 × 64 mm woofer, 1 × 19 mm tweeter, 1 passive radiator',
      output: '30 W',
      bluetooth: '5.3',
    },
    max: {
      dimensions: '26 × 16 × 9 cm',
      weight: '1.6 kg',
      battery: '28 h',
      waterproof: 'IP67',
      drivers: '2 × 64 mm woofers, 2 × 19 mm tweeters, 2 passive radiators',
      output: '60 W',
      bluetooth: '5.3',
    },
  },
}

export default defineEventHandler((event) => {
  if (getQuery(event).fail) {
    throw createError({ statusCode: 503, statusMessage: 'Specs service unavailable' })
  }
  setResponseHeader(event, 'Cache-Control', 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400')
  return SPECS
})
