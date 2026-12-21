export type CpuArchitecture = 'x86_64' | 'arm64' | 'unknown'

export type GpuVendor = 'nvidia' | 'amd' | 'intel' | 'apple' | 'none' | 'unknown'

export type RamGeneration = 'DDR4' | 'DDR5' | 'LPDDR5' | 'LPDDR5X' | 'Unified' | 'unknown'

export interface CpuPreset {
  id: string
  name: string
  vendor: 'Intel' | 'AMD' | 'Apple' | 'ARM' | 'Custom'
  architecture: CpuArchitecture
  cores: number
  threads: number
  instructionSets: string[]
  verifiedDate?: string
  notes?: string
}

export interface GpuPreset {
  id: string
  name: string
  vendor: GpuVendor
  architecture: string
  vramGb: number
  memoryBandwidthGbps: number | null
  computeCapability?: string
  isUnifiedMemory?: boolean
  supportedBackends: BackendId[]
  verifiedDate?: string
  notes?: string
}

export type BackendId = 'cpu' | 'cuda' | 'rocm' | 'vulkan' | 'sycl' | 'metal' | 'directml'

export interface HardwareConfig {
  cpu: CpuPreset
  gpu: GpuPreset | null
  gpuCount: number
  ramGb: number
  ramGeneration: RamGeneration
  ramBandwidthGbps: number | null
  availableRamGb: number
}
