import type { KvCachePrecision, ModelSpec } from '../types/model'
import type { KvCacheResult } from '../types/calculation'

export const KV_BYTES_PER_ELEMENT: Record<KvCachePrecision, number> = {
  FP32: 4.0,
  FP16: 2.0,
  BF16: 2.0,
  Q8_0: 1.06,
  Q4_0: 0.56,
}

const BYTES_PER_GB = 1024 ** 3

/**
 * Standard decoder Transformer KV cache formula:
 * M_KV = 2 * L * H_KV * D_H * T * B * S
 */
export function estimateKvCacheMemory(
  model: Pick<ModelSpec, 'layers' | 'kvHeads' | 'headDim' | 'modelClass'>,
  contextLength: number,
  concurrency: number,
  kvPrecision: KvCachePrecision,
): KvCacheResult {
  if (
    !Number.isFinite(model.layers) ||
    model.layers <= 0 ||
    !Number.isFinite(model.kvHeads) ||
    model.kvHeads <= 0 ||
    !Number.isFinite(model.headDim) ||
    model.headDim <= 0
  ) {
    return {
      bytes: 0,
      gb: 0,
      bytesPerElement: 0,
      isApproximate: true,
      error: 'Model architecture dimensions (layers, kvHeads, headDim) must be positive.',
    }
  }

  if (!Number.isFinite(contextLength) || contextLength <= 0) {
    return {
      bytes: 0,
      gb: 0,
      bytesPerElement: 0,
      isApproximate: true,
      error: 'Context length must be a positive number.',
    }
  }

  if (!Number.isFinite(concurrency) || concurrency <= 0) {
    return {
      bytes: 0,
      gb: 0,
      bytesPerElement: 0,
      isApproximate: true,
      error: 'Concurrency must be a positive number.',
    }
  }

  const bytesPerElement = KV_BYTES_PER_ELEMENT[kvPrecision]
  const bytes =
    2 *
    model.layers *
    model.kvHeads *
    model.headDim *
    contextLength *
    concurrency *
    bytesPerElement

  const isStandardAttention =
    model.modelClass === 'dense' || model.modelClass === 'moe'

  return {
    bytes,
    gb: bytes / BYTES_PER_GB,
    bytesPerElement,
    isApproximate: !isStandardAttention || kvPrecision === 'Q8_0' || kvPrecision === 'Q4_0',
  }
}
