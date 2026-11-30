import type { SizeId } from '~/utils/options'

export interface SizeSpecs {
  dimensions: string
  weight: string
  battery: string
  waterproof: string
  drivers: string
  output: string
  bluetooth: string
}

export interface SpecsResponse {
  model: string
  updatedAt: string
  sizes: Record<SizeId, SizeSpecs>
}
