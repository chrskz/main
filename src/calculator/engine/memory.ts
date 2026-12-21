import type { HardwareConfig } from '../types/hardware'
import type {
  FeasibilityStatus,
  MemoryAllocationResult,
  WorkloadConfig,
} from '../types/calculation'

export function allocateMemory(
  hardware: HardwareConfig,
  weightsGb: number,
  kvCacheGb: number,
  workload: WorkloadConfig,
  supportsPartialOffload = true,
): MemoryAllocationResult {
  const notes: string[] = []
  const runtimeOverheadGb = Math.max(0, workload.runtimeOverheadGb)
  const headroomMultiplier = Math.max(0, workload.memoryHeadroomPercent) / 100
  const baseRequiredGb = weightsGb + kvCacheGb + runtimeOverheadGb
  const headroomGb = baseRequiredGb * headroomMultiplier
  const totalRequiredGb = baseRequiredGb + headroomGb

  const hasGpu = hardware.gpu !== null && hardware.gpu.vendor !== 'none' && hardware.gpu.vramGb > 0
  const singleGpuVram = hasGpu ? hardware.gpu!.vramGb : 0
  const gpuCount = hasGpu ? Math.max(1, hardware.gpuCount) : 0
  const isUnified = Boolean(hardware.gpu?.isUnifiedMemory)

  // Keep GPU VRAM and System RAM strictly separated unless unified memory.
  const gpuAvailableGb = isUnified
    ? Math.min(singleGpuVram, hardware.availableRamGb)
    : singleGpuVram * gpuCount
  const cpuAvailableGb = Math.max(0, hardware.availableRamGb)

  if (gpuCount > 1 && !isUnified) {
    notes.push(
      `Multi-GPU (${gpuCount}× ${singleGpuVram} GB) assumes layer splitting; interconnect bandwidth and runtime support still apply.`,
    )
  }

  if (isUnified) {
    notes.push(
      'Unified memory is shared between CPU, GPU, and OS; available pool is bounded by usable RAM.',
    )
  }

  // CPU-only path
  if (!hasGpu || workload.gpuOffloadMode === 'cpu_only') {
    let status: FeasibilityStatus
    if (totalRequiredGb <= cpuAvailableGb * 0.85) {
      status = 'fits_comfortably'
    } else if (totalRequiredGb <= cpuAvailableGb) {
      status = 'fits_limited_headroom'
    } else {
      status = 'does_not_fit'
    }

    if (hasGpu && workload.gpuOffloadMode === 'cpu_only') {
      notes.push('Execution forced to CPU-only mode.')
    }

    return {
      weightsGb,
      kvCacheGb,
      runtimeOverheadGb,
      headroomGb,
      totalRequiredGb,
      gpuRequiredGb: 0,
      cpuRequiredGb: totalRequiredGb,
      gpuAvailableGb,
      cpuAvailableGb,
      offloadRatioGpu: 0,
      status,
      notes,
    }
  }

  // Manual offload ratio
  if (workload.gpuOffloadMode === 'manual' && workload.gpuLayerRatio !== undefined) {
    const ratio = Math.min(1, Math.max(0, workload.gpuLayerRatio))
    const gpuRequiredGb = weightsGb * ratio + kvCacheGb * ratio + runtimeOverheadGb * (ratio > 0 ? 1 : 0)
    const cpuRequiredGb = weightsGb * (1 - ratio) + kvCacheGb * (1 - ratio)

    const gpuFits = gpuRequiredGb <= gpuAvailableGb
    const cpuFits = cpuRequiredGb <= cpuAvailableGb
    let status: FeasibilityStatus

    if (!gpuFits || !cpuFits) {
      status = 'does_not_fit'
    } else if (ratio < 1) {
      status = 'requires_cpu_offload'
    } else if (gpuRequiredGb <= gpuAvailableGb * 0.85) {
      status = 'fits_comfortably'
    } else {
      status = 'fits_limited_headroom'
    }

    return {
      weightsGb,
      kvCacheGb,
      runtimeOverheadGb,
      headroomGb,
      totalRequiredGb,
      gpuRequiredGb,
      cpuRequiredGb,
      gpuAvailableGb,
      cpuAvailableGb,
      offloadRatioGpu: ratio,
      status,
      notes,
    }
  }

  // Automatic or GPU-only fit check
  if (totalRequiredGb <= gpuAvailableGb * 0.85) {
    return {
      weightsGb,
      kvCacheGb,
      runtimeOverheadGb,
      headroomGb,
      totalRequiredGb,
      gpuRequiredGb: totalRequiredGb,
      cpuRequiredGb: 0,
      gpuAvailableGb,
      cpuAvailableGb,
      offloadRatioGpu: 1,
      status: gpuCount > 1 && totalRequiredGb > singleGpuVram ? 'requires_multi_gpu' : 'fits_comfortably',
      notes,
    }
  }

  if (totalRequiredGb <= gpuAvailableGb) {
    notes.push('Less than 15% VRAM headroom remaining; long contexts or other apps may trigger OOM.')
    return {
      weightsGb,
      kvCacheGb,
      runtimeOverheadGb,
      headroomGb,
      totalRequiredGb,
      gpuRequiredGb: totalRequiredGb,
      cpuRequiredGb: 0,
      gpuAvailableGb,
      cpuAvailableGb,
      offloadRatioGpu: 1,
      status: gpuCount > 1 && totalRequiredGb > singleGpuVram ? 'requires_multi_gpu' : 'fits_limited_headroom',
      notes,
    }
  }

  // Does not fit on GPU alone
  if (workload.gpuOffloadMode === 'gpu_only' || !supportsPartialOffload || isUnified) {
    if (!isUnified && totalRequiredGb > gpuAvailableGb && totalRequiredGb <= singleGpuVram * 2) {
      notes.push('Requires multi-GPU VRAM or a higher-capacity GPU.')
    }
    return {
      weightsGb,
      kvCacheGb,
      runtimeOverheadGb,
      headroomGb,
      totalRequiredGb,
      gpuRequiredGb: totalRequiredGb,
      cpuRequiredGb: 0,
      gpuAvailableGb,
      cpuAvailableGb,
      offloadRatioGpu: 1,
      status: 'does_not_fit',
      notes,
    }
  }

  // Partial CPU/GPU offload estimate
  const usableGpuForModel = Math.max(0, gpuAvailableGb - runtimeOverheadGb)
  const modelAndKv = weightsGb + kvCacheGb
  const offloadRatioGpu = modelAndKv > 0 ? Math.min(1, usableGpuForModel / modelAndKv) : 0
  const gpuRequiredGb = Math.min(gpuAvailableGb, runtimeOverheadGb + modelAndKv * offloadRatioGpu)
  const cpuRequiredGb = Math.max(0, totalRequiredGb - gpuRequiredGb)

  if (cpuRequiredGb <= cpuAvailableGb) {
    notes.push(
      `Exceeds GPU VRAM (${gpuAvailableGb.toFixed(1)} GB). ~${Math.round(offloadRatioGpu * 100)}% can reside on GPU with the remainder offloaded to system RAM.`,
    )
    return {
      weightsGb,
      kvCacheGb,
      runtimeOverheadGb,
      headroomGb,
      totalRequiredGb,
      gpuRequiredGb,
      cpuRequiredGb,
      gpuAvailableGb,
      cpuAvailableGb,
      offloadRatioGpu,
      status: 'requires_cpu_offload',
      notes,
    }
  }

  notes.push('Exceeds both GPU VRAM and available system RAM.')
  return {
    weightsGb,
    kvCacheGb,
    runtimeOverheadGb,
    headroomGb,
    totalRequiredGb,
    gpuRequiredGb,
    cpuRequiredGb,
    gpuAvailableGb,
    cpuAvailableGb,
    offloadRatioGpu,
    status: 'does_not_fit',
    notes,
  }
}
