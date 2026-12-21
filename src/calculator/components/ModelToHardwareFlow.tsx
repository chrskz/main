import { useMemo, useState } from 'react'
import { MODEL_PRESETS } from '../data/models/models'
import { recommendHardwareTiers } from '../engine/recommendations'
import { formatGb } from '../utils/format'
import type { KvCachePrecision, ModelSpec, QuantizationFormat } from '../types/model'
import type { WorkloadConfig } from '../types/calculation'

const QUANT_OPTIONS: QuantizationFormat[] = [
  'Q4_K_M',
  'Q4_0',
  'Q5_K_M',
  'Q6_K',
  'Q8_0',
  'FP16',
  'BF16',
  'FP8',
  'INT8',
  'Q3_K_M',
  'Q2_K',
]

const KV_OPTIONS: KvCachePrecision[] = ['FP16', 'BF16', 'Q8_0', 'Q4_0', 'FP32']
const CONTEXT_OPTIONS = [2048, 4096, 8192, 16384, 32768, 65536, 131072]

export function ModelToHardwareFlow() {
  const [modelId, setModelId] = useState('llama-3.1-8b')
  const [customParamsB, setCustomParamsB] = useState(8)
  const [customLayers, setCustomLayers] = useState(32)
  const [customKvHeads, setCustomKvHeads] = useState(8)
  const [customHeadDim, setCustomHeadDim] = useState(128)
  const [quantization, setQuantization] = useState<QuantizationFormat>('Q4_K_M')
  const [contextLength, setContextLength] = useState(8192)
  const [concurrency, setConcurrency] = useState(1)
  const [kvPrecision, setKvPrecision] = useState<KvCachePrecision>('FP16')

  const model = useMemo<ModelSpec>(() => {
    if (modelId === 'custom') {
      return {
        id: 'custom-model',
        name: `Custom ${customParamsB}B`,
        architecture: 'Custom Transformer',
        modelClass: 'dense',
        totalParamsB: Math.max(0.1, customParamsB),
        layers: Math.max(1, customLayers),
        hiddenDim: customKvHeads * customHeadDim,
        attentionHeads: Math.max(1, customKvHeads),
        kvHeads: Math.max(1, customKvHeads),
        headDim: Math.max(1, customHeadDim),
        maxContext: contextLength,
        defaultFormat: 'GGUF',
        supportedQuantizations: QUANT_OPTIONS,
        isCustomEstimate: true,
      }
    }
    return MODEL_PRESETS.find((m) => m.id === modelId) ?? MODEL_PRESETS[1]
  }, [modelId, customParamsB, customLayers, customKvHeads, customHeadDim, contextLength])

  const workload = useMemo<WorkloadConfig>(
    () => ({
      contextLength,
      concurrency,
      kvPrecision,
      gpuOffloadMode: 'auto',
      runtimeOverheadGb: 1.0,
      memoryHeadroomPercent: 0,
      runtimeId: 'auto',
    }),
    [contextLength, concurrency, kvPrecision],
  )

  const tiers = useMemo(
    () => recommendHardwareTiers(model, quantization, workload),
    [model, quantization, workload],
  )

  const breakdown = tiers[0].memoryBreakdown
  const inputClass =
    'mt-1 w-full border border-[#323238] bg-[#1c1c20] px-3 py-2 text-sm text-[#e4e4e7] focus:border-[#7b9cc9] focus:outline-none'
  const labelClass = 'block text-xs font-medium text-[#a1a1aa]'

  return (
    <div className="space-y-10">
      {/* Inputs */}
      <div className="grid gap-8 border-b border-[#2a2a2f] pb-10 md:grid-cols-2">
        <div className="space-y-4">
          <h2 className="text-xs font-medium uppercase tracking-wider text-[#8c8c96]">
            Model
          </h2>
          <div>
            <label htmlFor="m-preset" className={labelClass}>
              Model Preset
            </label>
            <select
              id="m-preset"
              className={inputClass}
              value={modelId}
              onChange={(e) => setModelId(e.target.value)}
            >
              {Array.from(
                MODEL_PRESETS.reduce((groups, model) => {
                  const group = model.family ?? 'Other'
                  const list = groups.get(group) ?? []
                  list.push(model)
                  groups.set(group, list)
                  return groups
                }, new Map<string, typeof MODEL_PRESETS>()),
              ).map(([family, models]) => (
                <optgroup key={family} label={family}>
                  {models.map((m) => {
                    const kind =
                      m.modelClass === 'moe'
                        ? 'MoE'
                        : m.modelClass === 'hybrid'
                          ? m.activeParamsB
                            ? 'Hybrid MoE'
                            : 'Hybrid'
                          : 'Dense'
                    return (
                      <option key={m.id} value={m.id}>
                        {m.name} ({kind}, {m.totalParamsB}B)
                      </option>
                    )
                  })}
                </optgroup>
              ))}
              <option value="custom">Custom model (manual estimate)</option>
            </select>
          </div>

          {modelId === 'custom' && (
            <div className="grid grid-cols-2 gap-4 border-t border-[#2a2a2f] pt-4">
              <div>
                <label htmlFor="m-params" className={labelClass}>
                  Total Parameters (B)
                </label>
                <input
                  id="m-params"
                  type="number"
                  step={0.5}
                  min={0.5}
                  className={inputClass}
                  value={customParamsB}
                  onChange={(e) => setCustomParamsB(Number(e.target.value))}
                />
              </div>
              <div>
                <label htmlFor="m-layers" className={labelClass}>
                  Layers
                </label>
                <input
                  id="m-layers"
                  type="number"
                  min={1}
                  className={inputClass}
                  value={customLayers}
                  onChange={(e) => setCustomLayers(Number(e.target.value))}
                />
              </div>
              <div>
                <label htmlFor="m-kv-heads" className={labelClass}>
                  KV Heads
                </label>
                <input
                  id="m-kv-heads"
                  type="number"
                  min={1}
                  className={inputClass}
                  value={customKvHeads}
                  onChange={(e) => setCustomKvHeads(Number(e.target.value))}
                />
              </div>
              <div>
                <label htmlFor="m-head-dim" className={labelClass}>
                  Head Dimension
                </label>
                <input
                  id="m-head-dim"
                  type="number"
                  min={16}
                  step={16}
                  className={inputClass}
                  value={customHeadDim}
                  onChange={(e) => setCustomHeadDim(Number(e.target.value))}
                />
              </div>
            </div>
          )}

          <div>
            <label htmlFor="m-quant" className={labelClass}>
              Quantization
            </label>
            <select
              id="m-quant"
              className={inputClass}
              value={quantization}
              onChange={(e) => setQuantization(e.target.value as QuantizationFormat)}
            >
              {QUANT_OPTIONS.map((q) => (
                <option key={q} value={q}>
                  {q}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-xs font-medium uppercase tracking-wider text-[#8c8c96]">
            Workload
          </h2>
          <div>
            <label htmlFor="m-context" className={labelClass}>
              Context Length
            </label>
            <select
              id="m-context"
              className={inputClass}
              value={contextLength}
              onChange={(e) => setContextLength(Number(e.target.value))}
            >
              {CONTEXT_OPTIONS.map((ctx) => (
                <option key={ctx} value={ctx}>
                  {ctx >= 1024 ? `${ctx / 1024}K` : ctx} tokens
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="m-concurrency" className={labelClass}>
                Concurrent Sequences
              </label>
              <input
                id="m-concurrency"
                type="number"
                min={1}
                max={64}
                className={inputClass}
                value={concurrency}
                onChange={(e) => setConcurrency(Math.max(1, Number(e.target.value)))}
              />
            </div>
            <div>
              <label htmlFor="m-kv" className={labelClass}>
                KV Cache Precision
              </label>
              <select
                id="m-kv"
                className={inputClass}
                value={kvPrecision}
                onChange={(e) => setKvPrecision(e.target.value as KvCachePrecision)}
              >
                {KV_OPTIONS.map((kv) => (
                  <option key={kv} value={kv}>
                    {kv}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Memory Summary */}
      <div className="flex flex-wrap gap-x-10 gap-y-3 border-b border-[#2a2a2f] pb-6 font-mono text-xs text-[#d4d4d8]">
        <div>
          <span className="text-[#8c8c96]">Weights: </span>
          {formatGb(breakdown.weightsGb)}
        </div>
        <div>
          <span className="text-[#8c8c96]">KV Cache: </span>
          {formatGb(breakdown.kvCacheGb)}
        </div>
        <div>
          <span className="text-[#8c8c96]">Overhead: </span>
          {formatGb(breakdown.overheadGb)}
        </div>
        <div className="font-medium text-[#f4f4f5]">
          <span className="font-normal text-[#8c8c96]">Estimated Base: </span>
          {formatGb(breakdown.totalGb)}
        </div>
      </div>

      {/* Recommendations */}
      <div className="divide-y divide-[#2a2a2f]">
        {tiers.map((tier) => (
          <div key={tier.tier} className="grid gap-4 py-6 first:pt-0 sm:grid-cols-4">
            <div>
              <h3 className="text-base font-medium text-[#f4f4f5]">{tier.label}</h3>
              <p className="mt-0.5 text-xs capitalize text-[#8c8c96]">
                Confidence: {tier.confidence}
              </p>
            </div>
            <div className="space-y-1 text-sm sm:col-span-2">
              <div className="font-mono text-xs text-[#f4f4f5]">
                GPU: {tier.gpuSummary} · RAM: {tier.ramGb} GB
              </div>
              <div className="text-xs text-[#d4d4d8]">CPU: {tier.cpuSummary}</div>
              <div className="text-xs text-[#a1a1aa]">{tier.backendNote}</div>
            </div>
            <div className="text-xs leading-relaxed text-[#a1a1aa]">
              {tier.bottlenecks[0]}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
