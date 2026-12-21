import { useMemo, useState } from 'react'
import { ChevronDown, ChevronRight } from 'lucide-react'
import { CPU_PRESETS } from '../data/hardware/cpus'
import { GPU_PRESETS } from '../data/hardware/gpus'
import { MODEL_PRESETS } from '../data/models/models'
import { RUNTIME_DEFINITIONS } from '../data/runtimes/runtimes'
import { evaluateModelOnHardware } from '../engine/evaluate'
import {
  COMPATIBILITY_LABELS,
  FEASIBILITY_LABELS,
  FEASIBILITY_STYLES,
  formatGb,
} from '../utils/format'
import type { HardwareConfig, RamGeneration } from '../types/hardware'
import type { KvCachePrecision, QuantizationFormat } from '../types/model'
import type { RuntimeId } from '../types/runtime'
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

export function HardwareToModelsFlow() {
  const [cpuId, setCpuId] = useState(CPU_PRESETS[1].id)
  const [gpuId, setGpuId] = useState('rtx-4090-24gb')
  const [customVramGb, setCustomVramGb] = useState(16)
  const [gpuCount, setGpuCount] = useState(1)
  const [ramGb, setRamGb] = useState(32)
  const [ramGeneration, setRamGeneration] = useState<RamGeneration>('DDR5')
  const [availableRamGb, setAvailableRamGb] = useState(24)

  const [runtimeId, setRuntimeId] = useState<RuntimeId>('auto')
  const [quantization, setQuantization] = useState<QuantizationFormat>('Q4_K_M')
  const [contextLength, setContextLength] = useState(8192)
  const [concurrency, setConcurrency] = useState(1)
  const [kvPrecision, setKvPrecision] = useState<KvCachePrecision>('FP16')
  const [gpuOffloadMode, setGpuOffloadMode] = useState<WorkloadConfig['gpuOffloadMode']>('auto')
  const [runtimeOverheadGb, setRuntimeOverheadGb] = useState(1.0)
  const [memoryHeadroomPercent, setMemoryHeadroomPercent] = useState(0)
  const [showAdvanced, setShowAdvanced] = useState(false)

  const hardware = useMemo<HardwareConfig>(() => {
    const cpu = CPU_PRESETS.find((c) => c.id === cpuId) ?? CPU_PRESETS[0]
    const baseGpu = GPU_PRESETS.find((g) => g.id === gpuId) ?? null
    const gpu =
      baseGpu && baseGpu.id === 'custom-gpu'
        ? { ...baseGpu, vramGb: Math.max(0, customVramGb) }
        : baseGpu

    return {
      cpu,
      gpu,
      gpuCount: gpu?.isUnifiedMemory ? 1 : Math.max(1, gpuCount),
      ramGb: Math.max(1, ramGb),
      ramGeneration,
      ramBandwidthGbps: null,
      availableRamGb: Math.max(1, Math.min(availableRamGb, ramGb)),
    }
  }, [cpuId, gpuId, customVramGb, gpuCount, ramGb, ramGeneration, availableRamGb])

  const workload = useMemo<WorkloadConfig>(
    () => ({
      contextLength,
      concurrency,
      kvPrecision,
      gpuOffloadMode,
      runtimeOverheadGb,
      memoryHeadroomPercent,
      runtimeId,
    }),
    [
      contextLength,
      concurrency,
      kvPrecision,
      gpuOffloadMode,
      runtimeOverheadGb,
      memoryHeadroomPercent,
      runtimeId,
    ],
  )

  const evaluations = useMemo(
    () =>
      MODEL_PRESETS.map((model) =>
        evaluateModelOnHardware(hardware, model, quantization, workload),
      ),
    [hardware, quantization, workload],
  )

  const inputClass =
    'mt-1 w-full border border-[#323238] bg-[#1c1c20] px-3 py-2 text-sm text-[#e4e4e7] focus:border-[#7b9cc9] focus:outline-none'
  const labelClass = 'block text-xs font-medium text-[#a1a1aa]'

  return (
    <div className="space-y-10">
      {/* Configuration */}
      <div className="grid gap-8 border-b border-[#2a2a2f] pb-10 md:grid-cols-2">
        <div className="space-y-4">
          <h2 className="text-xs font-medium uppercase tracking-wider text-[#8c8c96]">
            Hardware
          </h2>

          <div>
            <label htmlFor="hw-gpu" className={labelClass}>
              GPU
            </label>
            <select
              id="hw-gpu"
              className={inputClass}
              value={gpuId}
              onChange={(e) => setGpuId(e.target.value)}
            >
              {GPU_PRESETS.map((gpu) => (
                <option key={gpu.id} value={gpu.id}>
                  {gpu.name}
                </option>
              ))}
            </select>
          </div>

          {gpuId === 'custom-gpu' && (
            <div>
              <label htmlFor="hw-custom-vram" className={labelClass}>
                Custom VRAM (GB)
              </label>
              <input
                id="hw-custom-vram"
                type="number"
                min={0}
                max={512}
                className={inputClass}
                value={customVramGb}
                onChange={(e) => setCustomVramGb(Number(e.target.value))}
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="hw-ram" className={labelClass}>
                System RAM (GB)
              </label>
              <input
                id="hw-ram"
                type="number"
                min={4}
                max={1024}
                className={inputClass}
                value={ramGb}
                onChange={(e) => {
                  const next = Number(e.target.value)
                  setRamGb(next)
                  setAvailableRamGb(Math.max(2, Math.round(next * 0.75)))
                }}
              />
            </div>
            <div>
              <label htmlFor="hw-gpu-count" className={labelClass}>
                GPU Count
              </label>
              <input
                id="hw-gpu-count"
                type="number"
                min={1}
                max={8}
                disabled={hardware.gpu?.vendor === 'none' || hardware.gpu?.isUnifiedMemory}
                className={`${inputClass} disabled:bg-[#16161a] disabled:text-[#6e6e77]`}
                value={hardware.gpu?.isUnifiedMemory ? 1 : gpuCount}
                onChange={(e) => setGpuCount(Math.max(1, Number(e.target.value)))}
              />
            </div>
          </div>

          <div>
            <label htmlFor="hw-cpu" className={labelClass}>
              CPU
            </label>
            <select
              id="hw-cpu"
              className={inputClass}
              value={cpuId}
              onChange={(e) => setCpuId(e.target.value)}
            >
              {CPU_PRESETS.map((cpu) => (
                <option key={cpu.id} value={cpu.id}>
                  {cpu.name} ({cpu.cores}C/{cpu.threads}T)
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-xs font-medium uppercase tracking-wider text-[#8c8c96]">
            Workload &amp; Runtime
          </h2>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="hw-quant" className={labelClass}>
                Quantization
              </label>
              <select
                id="hw-quant"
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
            <div>
              <label htmlFor="hw-runtime" className={labelClass}>
                Runtime
              </label>
              <select
                id="hw-runtime"
                className={inputClass}
                value={runtimeId}
                onChange={(e) => setRuntimeId(e.target.value as RuntimeId)}
              >
                <option value="auto">Automatic</option>
                {RUNTIME_DEFINITIONS.map((rt) => (
                  <option key={rt.id} value={rt.id}>
                    {rt.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="hw-context" className={labelClass}>
                Context Length
              </label>
              <select
                id="hw-context"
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
            <div>
              <label htmlFor="hw-concurrency" className={labelClass}>
                Concurrent Sequences
              </label>
              <input
                id="hw-concurrency"
                type="number"
                min={1}
                max={64}
                className={inputClass}
                value={concurrency}
                onChange={(e) => setConcurrency(Math.max(1, Number(e.target.value)))}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowAdvanced((prev) => !prev)}
            className="inline-flex items-center gap-1 text-xs text-[#a1a1aa] hover:text-[#f4f4f5]"
          >
            {showAdvanced ? (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            Advanced settings
          </button>

          {showAdvanced && (
            <div className="grid grid-cols-2 gap-4 border-t border-[#2a2a2f] pt-4">
              <div>
                <label htmlFor="hw-kv" className={labelClass}>
                  KV Cache Precision
                </label>
                <select
                  id="hw-kv"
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
              <div>
                <label htmlFor="hw-offload" className={labelClass}>
                  Offload Mode
                </label>
                <select
                  id="hw-offload"
                  className={inputClass}
                  value={gpuOffloadMode}
                  onChange={(e) =>
                    setGpuOffloadMode(e.target.value as WorkloadConfig['gpuOffloadMode'])
                  }
                >
                  <option value="auto">Automatic</option>
                  <option value="gpu_only">GPU only</option>
                  <option value="cpu_only">CPU only</option>
                </select>
              </div>
              <div>
                <label htmlFor="hw-avail-ram" className={labelClass}>
                  Available RAM (GB)
                </label>
                <input
                  id="hw-avail-ram"
                  type="number"
                  min={1}
                  max={ramGb}
                  className={inputClass}
                  value={availableRamGb}
                  onChange={(e) => setAvailableRamGb(Number(e.target.value))}
                />
              </div>
              <div>
                <label htmlFor="hw-ram-gen" className={labelClass}>
                  RAM Type
                </label>
                <select
                  id="hw-ram-gen"
                  className={inputClass}
                  value={ramGeneration}
                  onChange={(e) => setRamGeneration(e.target.value as RamGeneration)}
                >
                  <option value="DDR4">DDR4</option>
                  <option value="DDR5">DDR5</option>
                  <option value="LPDDR5">LPDDR5</option>
                  <option value="LPDDR5X">LPDDR5X</option>
                  <option value="Unified">Unified</option>
                </select>
              </div>
              <div>
                <label htmlFor="hw-overhead" className={labelClass}>
                  Runtime Overhead (GB)
                </label>
                <input
                  id="hw-overhead"
                  type="number"
                  step={0.25}
                  min={0}
                  max={16}
                  className={inputClass}
                  value={runtimeOverheadGb}
                  onChange={(e) => setRuntimeOverheadGb(Number(e.target.value))}
                />
              </div>
              <div>
                <label htmlFor="hw-headroom" className={labelClass}>
                  Safety Headroom (%)
                </label>
                <input
                  id="hw-headroom"
                  type="number"
                  min={0}
                  max={50}
                  className={inputClass}
                  value={memoryHeadroomPercent}
                  onChange={(e) => setMemoryHeadroomPercent(Number(e.target.value))}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Results */}
      <div>
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-xs font-medium uppercase tracking-wider text-[#8c8c96]">
            Estimated Compatibility ({quantization}, {contextLength / 1024}K ctx)
          </h2>
          <p className="font-mono text-xs text-[#8c8c96]">
            GPU: {hardware.gpu?.vendor === 'none' ? 'None' : `${hardware.gpu?.vramGb ?? 0} GB × ${hardware.gpuCount}`} · Usable RAM: {hardware.availableRamGb} GB
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#323238] text-xs font-medium text-[#8c8c96]">
                <th className="py-2.5 pr-4">Model</th>
                <th className="py-2.5 pr-4">Weights</th>
                <th className="py-2.5 pr-4">KV Cache</th>
                <th className="py-2.5 pr-4">Total</th>
                <th className="py-2.5 pr-4">Runtime</th>
                <th className="py-2.5">Memory Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2a2a2f]">
              {evaluations.map((item) => (
                <tr key={item.model.id} className="align-top">
                  <td className="py-3.5 pr-4">
                    <div className="font-medium text-[#f4f4f5]">{item.model.name}</div>
                    <div className="text-xs text-[#8c8c96]">
                      {item.model.modelClass === 'moe'
                        ? `MoE · ${item.model.totalParamsB}B total / ${item.model.activeParamsB}B active`
                        : `Dense · ${item.model.totalParamsB}B`}
                    </div>
                  </td>
                  <td className="py-3.5 pr-4 font-mono text-xs text-[#d4d4d8]">
                    {formatGb(item.weights.gb)}
                  </td>
                  <td className="py-3.5 pr-4 font-mono text-xs text-[#d4d4d8]">
                    {formatGb(item.kvCache.gb)}
                  </td>
                  <td className="py-3.5 pr-4 font-mono text-xs text-[#f4f4f5]">
                    <div>{formatGb(item.memory.totalRequiredGb)}</div>
                    <div className="text-[11px] text-[#8c8c96]">
                      G: {formatGb(item.memory.gpuRequiredGb)} / C: {formatGb(item.memory.cpuRequiredGb)}
                    </div>
                  </td>
                  <td className="py-3.5 pr-4 text-xs">
                    <div className="text-[#f4f4f5]">
                      {item.compatibility.runtimeName} ({item.compatibility.backend.toUpperCase()})
                    </div>
                    <div className="text-[#8c8c96]">
                      {COMPATIBILITY_LABELS[item.compatibility.status]}
                    </div>
                  </td>
                  <td className="py-3.5 text-xs">
                    <div className={`font-medium ${FEASIBILITY_STYLES[item.memory.status]}`}>
                      {FEASIBILITY_LABELS[item.memory.status]}
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#8c8c96]">
                      Perf: {item.performance.bottleneck === 'pcie_offload' ? 'PCIe-limited' : item.performance.confidence}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-[#8c8c96]">
          Memory estimates separate GPU VRAM and system RAM. Exact throughput
          (tokens/s) is not fabricated; performance labels indicate qualitative
          bottlenecks only.
        </p>
      </div>
    </div>
  )
}
