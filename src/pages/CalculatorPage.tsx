import { useState } from 'react'
import { HardwareToModelsFlow } from '../calculator/components/HardwareToModelsFlow'
import { ModelToHardwareFlow } from '../calculator/components/ModelToHardwareFlow'

type FlowMode = 'hardware-to-models' | 'model-to-hardware'

export function CalculatorPage() {
  const [flow, setFlow] = useState<FlowMode>('hardware-to-models')

  return (
    <div className="space-y-10">
      <header className="max-w-2xl">
        <h1 className="text-3xl font-semibold tracking-tight text-[#f4f4f5]">
          LLM Inference Calculator
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#a1a1aa]">
          Estimate model memory requirements, hardware compatibility, and
          inference feasibility across different consumer and workstation
          configurations.
        </p>

        {/* Segmented flow selector */}
        <div
          className="mt-6 inline-flex border border-[#323238] bg-[#1a1a1e] p-1"
          role="tablist"
          aria-label="Calculation direction"
        >
          <button
            type="button"
            role="tab"
            aria-selected={flow === 'hardware-to-models'}
            onClick={() => setFlow('hardware-to-models')}
            className={`px-4 py-1.5 text-sm transition-colors ${
              flow === 'hardware-to-models'
                ? 'bg-[#2c2c33] font-medium text-[#f4f4f5]'
                : 'text-[#a1a1aa] hover:text-[#f4f4f5]'
            }`}
          >
            I have hardware
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={flow === 'model-to-hardware'}
            onClick={() => setFlow('model-to-hardware')}
            className={`px-4 py-1.5 text-sm transition-colors ${
              flow === 'model-to-hardware'
                ? 'bg-[#2c2c33] font-medium text-[#f4f4f5]'
                : 'text-[#a1a1aa] hover:text-[#f4f4f5]'
            }`}
          >
            I have a model
          </button>
        </div>
      </header>

      {flow === 'hardware-to-models' ? (
        <HardwareToModelsFlow />
      ) : (
        <ModelToHardwareFlow />
      )}
    </div>
  )
}
