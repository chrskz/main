import type { QuantizationFormat } from '../types/model'
import type { WeightMemoryResult } from '../types/calculation'

/**
 * Effective bytes per parameter including typical block scale/metadata overhead.
 * Values reflect approximate storage characteristics, not exact tensor-by-tensor sizes.
 */
export const EFFECTIVE_BYTES_PER_PARAM: Record<QuantizationFormat, number> = {
  FP32: 4.0,
  BF16: 2.0,
  FP16: 2.0,
  FP8: 1.0,
  INT8: 1.02,
  Q8_0: 1.06,
  Q6_K: 0.82,
  Q5_K_M: 0.71,
  Q4_K_M: 0.6,
  Q4_0: 0.56,
  Q3_K_M: 0.48,
  Q2_K: 0.37,
  GPTQ_4BIT: 0.56,
  AWQ_4BIT: 0.56,
  EXL2_4BPW: 0.54,
}

const BYTES_PER_GB = 1024 ** 3

export function estimateWeightMemory(
  totalParamsB: number,
  quantization: QuantizationFormat,
): WeightMemoryResult {
  if (!Number.isFinite(totalParamsB) || totalParamsB <= 0) {
    return {
      bytes: 0,
      gb: 0,
      effectiveBytesPerParam: 0,
      isApproximate: true,
      error: 'Parameter count must be a positive number.',
    }
  }

  const effectiveBytesPerParam = EFFECTIVE_BYTES_PER_PARAM[quantization]
  if (!effectiveBytesPerParam) {
    return {
      bytes: 0,
      gb: 0,
      effectiveBytesPerParam: 0,
      isApproximate: true,
      error: `Unsupported quantization format: ${quantization}`,
    }
  }

  const params = totalParamsB * 1e9
  const bytes = params * effectiveBytesPerParam
  const gb = bytes / BYTES_PER_GB

  const isExact =
    quantization === 'FP32' || quantization === 'BF16' || quantization === 'FP16'

  return {
    bytes,
    gb,
    effectiveBytesPerParam,
    isApproximate: !isExact,
  }
}
