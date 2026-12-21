export type ModelClass =
  | 'dense'
  | 'moe'
  | 'hybrid'
  | 'ssm'
  | 'multimodal'
  | 'embedding'
  | 'reranker'

export type ModelFormat =
  | 'GGUF'
  | 'Safetensors'
  | 'PyTorch'
  | 'MLX'
  | 'ONNX'
  | 'TensorRT'
  | 'CoreML'
  | 'MLC'

export type QuantizationFormat =
  | 'FP32'
  | 'BF16'
  | 'FP16'
  | 'FP8'
  | 'INT8'
  | 'Q8_0'
  | 'Q6_K'
  | 'Q5_K_M'
  | 'Q4_K_M'
  | 'Q4_0'
  | 'Q3_K_M'
  | 'Q2_K'
  | 'GPTQ_4BIT'
  | 'AWQ_4BIT'
  | 'EXL2_4BPW'

export type KvCachePrecision = 'FP32' | 'FP16' | 'BF16' | 'Q8_0' | 'Q4_0'

export interface ModelSpec {
  id: string
  name: string
  /** Optional display group label for selectors (e.g. "Qwen 3.5", "Gemma 4"). */
  family?: string
  architecture: string
  modelClass: ModelClass
  /** Total parameters in billions (B). */
  totalParamsB: number
  /** Active parameters per token in billions (B), for MoE models. */
  activeParamsB?: number
  layers: number
  hiddenDim: number
  attentionHeads: number
  kvHeads: number
  headDim: number
  maxContext: number
  defaultFormat: ModelFormat
  supportedQuantizations: QuantizationFormat[]
  isCustomEstimate?: boolean
  notes?: string
  verifiedDate?: string
}
