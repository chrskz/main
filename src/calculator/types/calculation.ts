import type { BackendId } from './hardware'
import type { CompatibilityResult, RuntimeId } from './runtime'
import type { KvCachePrecision, ModelSpec, QuantizationFormat } from './model'

export type FeasibilityStatus =
  | 'fits_comfortably'
  | 'fits_limited_headroom'
  | 'requires_cpu_offload'
  | 'requires_multi_gpu'
  | 'does_not_fit'

export type ConfidenceLevel = 'measured' | 'calibrated' | 'theoretical' | 'low'

export interface WorkloadConfig {
  contextLength: number
  concurrency: number
  kvPrecision: KvCachePrecision
  gpuOffloadMode: 'auto' | 'gpu_only' | 'cpu_only' | 'manual'
  gpuLayerRatio?: number
  runtimeOverheadGb: number
  memoryHeadroomPercent: number
  runtimeId: RuntimeId
  preferredBackend?: BackendId
}

export interface WeightMemoryResult {
  bytes: number
  gb: number
  effectiveBytesPerParam: number
  isApproximate: boolean
  error?: string
}

export interface KvCacheResult {
  bytes: number
  gb: number
  bytesPerElement: number
  isApproximate: boolean
  error?: string
}

export interface MemoryAllocationResult {
  weightsGb: number
  kvCacheGb: number
  runtimeOverheadGb: number
  headroomGb: number
  totalRequiredGb: number
  gpuRequiredGb: number
  cpuRequiredGb: number
  gpuAvailableGb: number
  cpuAvailableGb: number
  offloadRatioGpu: number
  status: FeasibilityStatus
  notes: string[]
}

export interface PerformanceEstimate {
  confidence: ConfidenceLevel
  note: string
  bottleneck: 'memory_bandwidth' | 'pcie_offload' | 'capacity' | 'unknown'
}

export interface ModelEvaluation {
  model: ModelSpec
  quantization: QuantizationFormat
  weights: WeightMemoryResult
  kvCache: KvCacheResult
  memory: MemoryAllocationResult
  compatibility: CompatibilityResult
  performance: PerformanceEstimate
}

export interface HardwareTierRecommendation {
  tier: 'minimum' | 'recommended' | 'comfortable'
  label: string
  cpuSummary: string
  ramGb: number
  gpuSummary: string
  vramGb: number
  backendNote: string
  memoryBreakdown: {
    weightsGb: number
    kvCacheGb: number
    overheadGb: number
    totalGb: number
  }
  bottlenecks: string[]
  confidence: ConfidenceLevel
}
