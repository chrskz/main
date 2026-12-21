import { describe, expect, it } from 'vitest'
import { estimateWeightMemory } from './weights'
import { estimateKvCacheMemory } from './kv-cache'
import { allocateMemory } from './memory'
import { evaluateRuntimeCompatibility } from './compatibility'
import { recommendHardwareTiers } from './recommendations'
import { CPU_PRESETS } from '../data/hardware/cpus'
import { GPU_PRESETS } from '../data/hardware/gpus'
import { MODEL_PRESETS } from '../data/models/models'
import type { HardwareConfig } from '../types/hardware'
import type { WorkloadConfig } from '../types/calculation'

const baseWorkload: WorkloadConfig = {
  contextLength: 8192,
  concurrency: 1,
  kvPrecision: 'FP16',
  gpuOffloadMode: 'auto',
  runtimeOverheadGb: 1.0,
  memoryHeadroomPercent: 0,
  runtimeId: 'auto',
}

const rtx4090Hardware: HardwareConfig = {
  cpu: CPU_PRESETS[1],
  gpu: GPU_PRESETS.find((g) => g.id === 'rtx-4090-24gb')!,
  gpuCount: 1,
  ramGb: 64,
  ramGeneration: 'DDR5',
  ramBandwidthGbps: 80,
  availableRamGb: 52,
}

describe('estimateWeightMemory', () => {
  it('computes exact FP16 and BF16 weight size', () => {
    const fp16 = estimateWeightMemory(8, 'FP16')
    expect(fp16.error).toBeUndefined()
    expect(fp16.isApproximate).toBe(false)
    expect(fp16.bytes).toBeCloseTo(16e9, -4)
    expect(fp16.gb).toBeCloseTo(16e9 / 1024 ** 3, 4)

    const bf16 = estimateWeightMemory(8, 'BF16')
    expect(bf16.bytes).toBe(fp16.bytes)
  })

  it('computes INT8 and GGUF quantization estimates with overhead', () => {
    const int8 = estimateWeightMemory(8, 'INT8')
    expect(int8.isApproximate).toBe(true)
    expect(int8.effectiveBytesPerParam).toBeGreaterThan(1)

    const q4km = estimateWeightMemory(8, 'Q4_K_M')
    const q80 = estimateWeightMemory(8, 'Q8_0')
    expect(q4km.gb).toBeLessThan(q80.gb)
    expect(q80.gb).toBeLessThan(estimateWeightMemory(8, 'FP16').gb)
  })

  it('rejects invalid parameter counts', () => {
    const zero = estimateWeightMemory(0, 'FP16')
    expect(zero.error).toBeDefined()
    expect(zero.gb).toBe(0)
  })
})

describe('estimateKvCacheMemory', () => {
  const llama8b = MODEL_PRESETS.find((m) => m.id === 'llama-3.1-8b')!

  it('matches the manual GQA formula for Llama 3.1 8B at 8K FP16', () => {
    // 2 * 32 * 8 * 128 * 8192 * 1 * 2 = 1,073,741,824 bytes = 1.0 GiB
    const kv = estimateKvCacheMemory(llama8b, 8192, 1, 'FP16')
    expect(kv.error).toBeUndefined()
    expect(kv.bytes).toBe(1073741824)
    expect(kv.gb).toBeCloseTo(1.0, 6)
  })

  it('scales linearly with context length and concurrency', () => {
    const base = estimateKvCacheMemory(llama8b, 4096, 1, 'FP16')
    const doubledCtx = estimateKvCacheMemory(llama8b, 8192, 1, 'FP16')
    const doubledBatch = estimateKvCacheMemory(llama8b, 4096, 2, 'FP16')
    expect(doubledCtx.bytes).toBe(base.bytes * 2)
    expect(doubledBatch.bytes).toBe(base.bytes * 2)
  })

  it('reduces memory with quantized KV cache', () => {
    const fp16 = estimateKvCacheMemory(llama8b, 8192, 1, 'FP16')
    const q8 = estimateKvCacheMemory(llama8b, 8192, 1, 'Q8_0')
    expect(q8.bytes).toBeLessThan(fp16.bytes)
    expect(q8.isApproximate).toBe(true)
  })

  it('rejects invalid architecture dimensions', () => {
    const invalid = estimateKvCacheMemory(
      { layers: 0, kvHeads: 8, headDim: 128, modelClass: 'dense' },
      8192,
      1,
      'FP16',
    )
    expect(invalid.error).toBeDefined()
  })
})

describe('allocateMemory', () => {
  it('fits comfortably on GPU when under 85% of VRAM', () => {
    const res = allocateMemory(rtx4090Hardware, 10, 2, baseWorkload, true)
    expect(res.status).toBe('fits_comfortably')
    expect(res.gpuRequiredGb).toBe(13)
    expect(res.cpuRequiredGb).toBe(0)
  })

  it('uses partial CPU offload when exceeding VRAM but fitting in RAM', () => {
    const res = allocateMemory(rtx4090Hardware, 32, 4, baseWorkload, true)
    expect(res.status).toBe('requires_cpu_offload')
    expect(res.cpuRequiredGb).toBeGreaterThan(0)
    expect(res.offloadRatioGpu).toBeGreaterThan(0)
    expect(res.offloadRatioGpu).toBeLessThan(1)
  })

  it('reports does_not_fit when exceeding both GPU VRAM and RAM', () => {
    const res = allocateMemory(rtx4090Hardware, 120, 20, baseWorkload, true)
    expect(res.status).toBe('does_not_fit')
  })

  it('handles CPU-only mode separately from VRAM', () => {
    const cpuOnlyWorkload: WorkloadConfig = { ...baseWorkload, gpuOffloadMode: 'cpu_only' }
    const res = allocateMemory(rtx4090Hardware, 10, 2, cpuOnlyWorkload, true)
    expect(res.gpuRequiredGb).toBe(0)
    expect(res.cpuRequiredGb).toBe(13)
    expect(res.status).toBe('fits_comfortably')
  })
})

describe('evaluateRuntimeCompatibility', () => {
  const llama8b = MODEL_PRESETS.find((m) => m.id === 'llama-3.1-8b')!

  it('marks llama.cpp + CUDA + Q4_K_M as supported', () => {
    const res = evaluateRuntimeCompatibility(rtx4090Hardware, llama8b, 'Q4_K_M', 'llama_cpp', 'cuda')
    expect(res.status).toBe('supported')
  })

  it('marks MLX on NVIDIA hardware as unsupported', () => {
    const res = evaluateRuntimeCompatibility(rtx4090Hardware, llama8b, 'Q4_0', 'mlx')
    expect(res.status).toBe('unsupported')
  })

  it('marks custom unknown GPU as unknown', () => {
    const unknownHw: HardwareConfig = {
      ...rtx4090Hardware,
      gpu: GPU_PRESETS.find((g) => g.id === 'custom-gpu')!,
    }
    const res = evaluateRuntimeCompatibility(unknownHw, llama8b, 'Q4_K_M', 'llama_cpp')
    expect(res.status).toBe('unknown')
  })
})

describe('recommendHardwareTiers', () => {
  it('returns ordered minimum, recommended, and comfortable tiers', () => {
    const llama8b = MODEL_PRESETS.find((m) => m.id === 'llama-3.1-8b')!
    const tiers = recommendHardwareTiers(llama8b, 'Q4_K_M', baseWorkload)
    expect(tiers).toHaveLength(3)
    expect(tiers[0].tier).toBe('minimum')
    expect(tiers[1].tier).toBe('recommended')
    expect(tiers[2].tier).toBe('comfortable')
    expect(tiers[0].vramGb).toBeLessThanOrEqual(tiers[1].vramGb)
    expect(tiers[1].vramGb).toBeLessThanOrEqual(tiers[2].vramGb)
  })
})

describe('GPU presets', () => {
  it('includes current workstation families with unique usable specs', () => {
    const ids = GPU_PRESETS.map((gpu) => gpu.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const id of [
      'radeon-ai-pro-r9700-32gb',
      'radeon-ai-pro-r9600-32gb',
      'rtx-pro-6000-blackwell-96gb',
      'rtx-pro-4000-blackwell-24gb',
      'rtx-a2000-12gb',
    ]) {
      const gpu = GPU_PRESETS.find((item) => item.id === id)
      expect(gpu?.vramGb).toBeGreaterThan(0)
      expect(gpu?.supportedBackends.length).toBeGreaterThan(0)
    }
  })
})
