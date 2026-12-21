import { RUNTIME_DEFINITIONS } from '../data/runtimes/runtimes'
import type { BackendId, HardwareConfig } from '../types/hardware'
import type { ModelSpec, QuantizationFormat } from '../types/model'
import type {
  CompatibilityResult,
  RuntimeId,
} from '../types/runtime'

export function resolveRuntimeAndBackend(
  hardware: HardwareConfig,
  model: ModelSpec,
  quantization: QuantizationFormat,
  requestedRuntime: RuntimeId,
  preferredBackend?: BackendId,
): CompatibilityResult {
  if (requestedRuntime === 'auto') {
    const candidates = RUNTIME_DEFINITIONS.map((rt) =>
      evaluateRuntimeCompatibility(hardware, model, quantization, rt.id, preferredBackend),
    )

    const best =
      candidates.find((c) => c.status === 'supported') ??
      candidates.find((c) => c.status === 'supported_with_limitations') ??
      candidates.find((c) => c.status === 'unknown') ??
      candidates[0]

    return best
  }

  return evaluateRuntimeCompatibility(
    hardware,
    model,
    quantization,
    requestedRuntime,
    preferredBackend,
  )
}

export function evaluateRuntimeCompatibility(
  hardware: HardwareConfig,
  model: ModelSpec,
  quantization: QuantizationFormat,
  runtimeId: Exclude<RuntimeId, 'auto'>,
  preferredBackend?: BackendId,
): CompatibilityResult {
  const runtime = RUNTIME_DEFINITIONS.find((r) => r.id === runtimeId)
  if (!runtime) {
    return {
      status: 'unknown',
      runtimeId,
      runtimeName: runtimeId,
      backend: 'cpu',
      reasons: ['Runtime metadata is not available.'],
    }
  }

  const reasons: string[] = []
  const gpuBackends = hardware.gpu?.supportedBackends ?? ['cpu']
  const availableBackends = preferredBackend
    ? [preferredBackend].filter((b) => gpuBackends.includes(b) || b === 'cpu')
    : gpuBackends

  const matchingBackend = availableBackends.find((b) =>
    runtime.supportedBackends.includes(b),
  )

  if (!matchingBackend) {
    return {
      status: 'unsupported',
      runtimeId: runtime.id,
      runtimeName: runtime.name,
      backend: 'cpu',
      reasons: [
        `${runtime.name} does not list a compatible backend for ${hardware.gpu?.name ?? 'this CPU-only configuration'}.`,
      ],
    }
  }

  if (runtime.id === 'mlx' && hardware.gpu?.vendor !== 'apple') {
    return {
      status: 'unsupported',
      runtimeId: runtime.id,
      runtimeName: runtime.name,
      backend: matchingBackend,
      reasons: ['MLX requires Apple Silicon hardware.'],
    }
  }

  if (
    runtime.id === 'vllm' &&
    matchingBackend === 'cpu'
  ) {
    return {
      status: 'unsupported',
      runtimeId: runtime.id,
      runtimeName: runtime.name,
      backend: matchingBackend,
      reasons: ['vLLM primarily targets CUDA or ROCm accelerators, not CPU-only execution.'],
    }
  }

  const quantSupported = runtime.supportedQuantizations.includes(quantization)
  if (!quantSupported) {
    return {
      status: 'unsupported',
      runtimeId: runtime.id,
      runtimeName: runtime.name,
      backend: matchingBackend,
      reasons: [
        `${runtime.name} does not list ${quantization} in its supported quantization matrix.`,
      ],
    }
  }

  if (hardware.gpu?.vendor === 'unknown') {
    reasons.push('Custom GPU vendor is unknown; compatibility cannot be fully verified.')
    return {
      status: 'unknown',
      runtimeId: runtime.id,
      runtimeName: runtime.name,
      backend: matchingBackend,
      reasons,
    }
  }

  if (hardware.gpu?.vendor === 'amd' && matchingBackend === 'rocm') {
    reasons.push('ROCm support depends on OS, driver, and runtime build version.')
    return {
      status: 'supported_with_limitations',
      runtimeId: runtime.id,
      runtimeName: runtime.name,
      backend: matchingBackend,
      reasons,
    }
  }

  if (model.isCustomEstimate) {
    reasons.push('Custom model architecture is user-supplied; verify runtime support.')
    return {
      status: 'supported_with_limitations',
      runtimeId: runtime.id,
      runtimeName: runtime.name,
      backend: matchingBackend,
      reasons,
    }
  }

  reasons.push(`${runtime.name} supports ${quantization} on the ${matchingBackend.toUpperCase()} backend.`)
  return {
    status: 'supported',
    runtimeId: runtime.id,
    runtimeName: runtime.name,
    backend: matchingBackend,
    reasons,
  }
}
