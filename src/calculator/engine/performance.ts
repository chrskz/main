import type {
  MemoryAllocationResult,
  PerformanceEstimate,
} from '../types/calculation'

/**
 * Qualitative performance feasibility assessment.
 * Deliberately avoids fabricating exact tokens/second values without measured benchmarks.
 */
export function estimatePerformanceFeasibility(
  memory: MemoryAllocationResult,
): PerformanceEstimate {
  if (memory.status === 'does_not_fit') {
    return {
      confidence: 'theoretical',
      bottleneck: 'capacity',
      note: 'Configuration cannot hold the required weights and KV cache.',
    }
  }

  if (memory.offloadRatioGpu === 0) {
    return {
      confidence: 'theoretical',
      bottleneck: 'memory_bandwidth',
      note: 'CPU-only inference is strongly bounded by system RAM bandwidth and CPU SIMD throughput.',
    }
  }

  if (memory.status === 'requires_cpu_offload') {
    return {
      confidence: 'theoretical',
      bottleneck: 'pcie_offload',
      note: 'Partial CPU offload transfers activations across PCIe each token; expect noticeably slower generation than GPU-resident execution.',
    }
  }

  return {
    confidence: 'theoretical',
    bottleneck: 'memory_bandwidth',
    note: 'GPU-resident execution is primarily bounded by VRAM memory bandwidth. Measured throughput depends on runtime kernels and batch size.',
  }
}
