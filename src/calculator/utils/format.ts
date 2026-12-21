import type { FeasibilityStatus } from '../types/calculation'
import type { CompatibilityStatus } from '../types/runtime'

export function formatGb(value: number): string {
  if (!Number.isFinite(value)) return '—'
  if (value < 0.1 && value > 0) return `${(value * 1024).toFixed(0)} MB`
  return `${value.toFixed(2)} GB`
}

export const FEASIBILITY_LABELS: Record<FeasibilityStatus, string> = {
  fits_comfortably: 'Fits comfortably',
  fits_limited_headroom: 'Fits with limited headroom',
  requires_cpu_offload: 'Requires partial CPU offload',
  requires_multi_gpu: 'Requires multi-GPU',
  does_not_fit: 'Does not fit',
}

export const FEASIBILITY_STYLES: Record<FeasibilityStatus, string> = {
  fits_comfortably: 'text-[#6ec28e]',
  fits_limited_headroom: 'text-[#d9b25f]',
  requires_cpu_offload: 'text-[#8fb0dc]',
  requires_multi_gpu: 'text-[#b69cd4]',
  does_not_fit: 'text-[#d97b7b]',
}

export const COMPATIBILITY_LABELS: Record<CompatibilityStatus, string> = {
  supported: 'Supported',
  supported_with_limitations: 'Supported (limitations)',
  unknown: 'Unknown',
  unsupported: 'Unsupported',
}
