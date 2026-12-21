import { estimateWeightMemory } from './weights'
import { estimateKvCacheMemory } from './kv-cache'
import type { ModelSpec, QuantizationFormat } from '../types/model'
import type {
  HardwareTierRecommendation,
  WorkloadConfig,
} from '../types/calculation'

function roundUpToStandardMemory(gb: number): number {
  const tiers = [8, 12, 16, 24, 32, 48, 64, 96, 128, 192, 256, 512]
  return tiers.find((t) => t >= gb) ?? Math.ceil(gb / 64) * 64
}

export function recommendHardwareTiers(
  model: ModelSpec,
  quantization: QuantizationFormat,
  workload: WorkloadConfig,
): HardwareTierRecommendation[] {
  const weights = estimateWeightMemory(model.totalParamsB, quantization)
  const kv = estimateKvCacheMemory(
    model,
    workload.contextLength,
    workload.concurrency,
    workload.kvPrecision,
  )

  const overheadGb = Math.max(0.5, workload.runtimeOverheadGb)
  const baseTotal = weights.gb + kv.gb + overheadGb
  const confidence = model.isCustomEstimate ? 'low' : 'theoretical'

  const minVram = roundUpToStandardMemory(Math.max(8, Math.ceil(baseTotal * 0.6)))
  const minRam = roundUpToStandardMemory(Math.ceil(baseTotal * 1.25))

  const recVram = roundUpToStandardMemory(Math.ceil(baseTotal * 1.15))
  const recRam = roundUpToStandardMemory(Math.max(16, Math.ceil(baseTotal * 1.25)))

  const comfVram = roundUpToStandardMemory(Math.ceil(baseTotal * 1.5))
  const comfRam = roundUpToStandardMemory(Math.max(32, Math.ceil(baseTotal * 1.75)))

  const sharedBreakdown = {
    weightsGb: weights.gb,
    kvCacheGb: kv.gb,
    overheadGb,
    totalGb: baseTotal,
  }

  return [
    {
      tier: 'minimum',
      label: 'Minimum',
      cpuSummary: '6+ core x86_64 (AVX2) or ARM64',
      ramGb: minRam,
      gpuSummary: `${minVram} GB VRAM (or CPU offload)`,
      vramGb: minVram,
      backendNote: 'llama.cpp / Ollama with partial CPU offload if VRAM is below total memory.',
      memoryBreakdown: sharedBreakdown,
      bottlenecks: [
        'May require CPU offload across PCIe, reducing token generation speed.',
        'Limited room for longer context or concurrent requests.',
      ],
      confidence,
    },
    {
      tier: 'recommended',
      label: 'Recommended',
      cpuSummary: '8+ core x86_64 (AVX2/AVX-512) or Apple Silicon',
      ramGb: recRam,
      gpuSummary: `${recVram} GB VRAM (GPU-resident)`,
      vramGb: recVram,
      backendNote: 'CUDA, ROCm, Metal, or Vulkan with full model resident in VRAM/unified memory.',
      memoryBreakdown: sharedBreakdown,
      bottlenecks: ['VRAM memory bandwidth governs single-stream decode speed.'],
      confidence,
    },
    {
      tier: 'comfortable',
      label: 'Comfortable',
      cpuSummary: '12+ core workstation CPU or Apple M-series Max/Ultra',
      ramGb: comfRam,
      gpuSummary: `${comfVram} GB VRAM (or multi-GPU / high-memory unified)`,
      vramGb: comfVram,
      backendNote: 'Full GPU residency with headroom for longer context, batching, and desktop apps.',
      memoryBreakdown: sharedBreakdown,
      bottlenecks: ['Minimal memory pressure under typical local workloads.'],
      confidence,
    },
  ]
}
