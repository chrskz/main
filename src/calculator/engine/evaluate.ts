import { estimateWeightMemory } from './weights'
import { estimateKvCacheMemory } from './kv-cache'
import { resolveRuntimeAndBackend } from './compatibility'
import { allocateMemory } from './memory'
import { estimatePerformanceFeasibility } from './performance'
import { RUNTIME_DEFINITIONS } from '../data/runtimes/runtimes'
import type { HardwareConfig } from '../types/hardware'
import type { ModelSpec, QuantizationFormat } from '../types/model'
import type { ModelEvaluation, WorkloadConfig } from '../types/calculation'

export function evaluateModelOnHardware(
  hardware: HardwareConfig,
  model: ModelSpec,
  quantization: QuantizationFormat,
  workload: WorkloadConfig,
): ModelEvaluation {
  const weights = estimateWeightMemory(model.totalParamsB, quantization)
  const kvCache = estimateKvCacheMemory(
    model,
    workload.contextLength,
    workload.concurrency,
    workload.kvPrecision,
  )

  const compatibility = resolveRuntimeAndBackend(
    hardware,
    model,
    quantization,
    workload.runtimeId,
    workload.preferredBackend,
  )

  const runtimeDef = RUNTIME_DEFINITIONS.find((r) => r.id === compatibility.runtimeId)
  const supportsPartialOffload = runtimeDef?.supportsPartialOffload ?? true

  const memory = allocateMemory(
    hardware,
    weights.gb,
    kvCache.gb,
    workload,
    supportsPartialOffload,
  )

  const performance = estimatePerformanceFeasibility(memory)

  return {
    model,
    quantization,
    weights,
    kvCache,
    memory,
    compatibility,
    performance,
  }
}
