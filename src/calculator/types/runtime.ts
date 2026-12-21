import type { BackendId } from './hardware'
import type { ModelFormat, QuantizationFormat } from './model'

export type RuntimeId = 'auto' | 'llama_cpp' | 'ollama' | 'mlx' | 'vllm' | 'onnxruntime'

export interface RuntimeDefinition {
  id: Exclude<RuntimeId, 'auto'>
  name: string
  description: string
  supportedBackends: BackendId[]
  supportedFormats: ModelFormat[]
  supportedQuantizations: QuantizationFormat[]
  supportsPartialOffload: boolean
  supportsMultiGpu: boolean
  notes?: string
}

export type CompatibilityStatus =
  | 'supported'
  | 'supported_with_limitations'
  | 'unknown'
  | 'unsupported'

export interface CompatibilityResult {
  status: CompatibilityStatus
  runtimeId: Exclude<RuntimeId, 'auto'>
  runtimeName: string
  backend: BackendId
  reasons: string[]
}
