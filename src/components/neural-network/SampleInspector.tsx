import React from 'react';
import { InspectionSnapshot } from '../../lib/neural-network/engine';
import { DatasetDef } from '../../lib/neural-network/datasets';

interface SampleInspectorProps {
  snapshot: InspectionSnapshot;
  dataset: DatasetDef;
  sampleIndex: number;
  setSampleIndex: (idx: number) => void;
}

export const SampleInspector: React.FC<SampleInspectorProps> = ({
  snapshot,
  dataset,
  sampleIndex,
  setSampleIndex,
}) => {
  const totalSamples = dataset.inputs.length;
  const safeSampleIndex = sampleIndex < totalSamples ? sampleIndex : 0;

  const handlePrev = () => {
    setSampleIndex((safeSampleIndex - 1 + totalSamples) % totalSamples);
  };

  const handleNext = () => {
    setSampleIndex((safeSampleIndex + 1) % totalSamples);
  };

  const currentLabel = dataset.sampleLabels?.[safeSampleIndex] || `Sample #${safeSampleIndex + 1}`;

  return (
    <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
      {/* CARD 1: Data Sample & Prediction Distribution */}
      <div className="bg-white border border-[#ebebeb] rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col justify-between space-y-4 font-sans">
        <div className="flex items-center justify-between border-b border-[#ebebeb] pb-3">
          <div>
            <span className="text-xs font-semibold text-[#888888] font-mono uppercase tracking-wide">
              Data Sample Inspection
            </span>
            <h3 className="text-sm sm:text-base font-semibold text-[#171717] tracking-tight mt-0.5">
              {currentLabel}
            </h3>
          </div>

          {/* Stepper Buttons */}
          <div className="flex items-center gap-1">
            <button
              onClick={handlePrev}
              className="w-7 h-7 rounded-full bg-[#f5f5f5] hover:bg-[#ebebeb] text-[#171717] font-bold flex items-center justify-center transition-colors text-sm"
              title="Previous Sample"
            >
              ‹
            </button>
            <span className="text-xs font-mono font-semibold text-[#171717] px-2">
              {safeSampleIndex + 1} / {totalSamples}
            </span>
            <button
              onClick={handleNext}
              className="w-7 h-7 rounded-full bg-[#f5f5f5] hover:bg-[#ebebeb] text-[#171717] font-bold flex items-center justify-center transition-colors text-sm"
              title="Next Sample"
            >
              ›
            </button>
          </div>
        </div>

        {/* Inputs & Targets Table */}
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="bg-[#fafafa] p-3 rounded-xl border border-[#ebebeb]">
            <span className="font-semibold text-[#888888] font-mono uppercase tracking-wider block mb-1">
              Sample Inputs (x)
            </span>
            <div className="space-y-1 font-mono">
              {snapshot.inputs.map((val, i) => (
                <div key={i} className="flex justify-between text-[#171717]">
                  <span className="text-[#888888]">{dataset.inputNames[i] || `x${i + 1}`}:</span>
                  <span className="font-bold">{val.toFixed(3)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#fafafa] p-3 rounded-xl border border-[#ebebeb]">
            <span className="font-semibold text-[#888888] font-mono uppercase tracking-wider block mb-1">
              Target Output (y)
            </span>
            <div className="space-y-1 font-mono">
              {snapshot.targets.map((val, i) => (
                <div key={i} className="flex justify-between text-[#171717]">
                  <span className="text-[#888888]">{dataset.outputNames[i] || `y${i + 1}`}:</span>
                  <span className="font-bold text-[#0070f3]">{val.toFixed(3)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Prediction Probabilities Confidence Bar */}
        <div className="space-y-2 pt-2 border-t border-[#ebebeb]">
          <span className="text-xs font-semibold text-[#171717] font-mono uppercase tracking-wide block">
            Model Prediction Output Confidence
          </span>
          <div className="space-y-2">
            {snapshot.prediction.map((prob, i) => {
              const label = dataset.outputNames[i] || `Class ${i + 1}`;
              const targetVal = snapshot.targets[i] ?? 0;
              const pct = Math.max(0, Math.min(100, prob * 100));

              return (
                <div key={i} className="space-y-1 text-xs">
                  <div className="flex justify-between font-mono">
                    <span className="font-medium text-[#171717]">
                      {label} {targetVal > 0.5 && <strong className="text-[#50e3c2] text-[10px] ml-1">(Target)</strong>}
                    </span>
                    <span className="font-bold text-[#0070f3]">{pct.toFixed(1)}%</span>
                  </div>
                  <div className="w-full h-2 bg-[#f5f5f5] rounded-full overflow-hidden border border-[#ebebeb]">
                    <div
                      className="h-full bg-gradient-to-r from-[#0070f3] to-[#50e3c2] transition-all duration-300 rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* CARD 2: Step by Step Mathematics Panel */}
      <div className="bg-[#171717] text-white border border-[#333333] rounded-2xl p-4 sm:p-5 shadow-sm space-y-4 font-mono text-xs flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between border-b border-[#262626] pb-3 mb-3">
            <span className="text-xs font-bold text-[#50e3c2] uppercase tracking-wide">
              Step by Step Mathematical Breakdown
            </span>
            <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-[#262626] text-white border border-[#333333]">
              Loss: {snapshot.loss.toFixed(6)}
            </span>
          </div>

          <div className="space-y-3 text-slate-300">
            {/* Step 1: Forward Weighted Sum */}
            <div className="bg-[#0a0a0a] p-3 rounded-xl border border-[#262626] space-y-1">
              <div className="text-[#f5a623] font-bold text-[11px]">
                1. Linear Weighted Combination (z)
              </div>
              <p className="text-[11px] text-[#888888] font-sans">
                For each neuron j in layer l:
              </p>
              <div className="text-[#0070f3] text-xs font-mono">
                z<sup>(l)</sup><sub>j</sub> = ∑ (W<sup>(l)</sup><sub>j,i</sub> · a<sup>(l-1)</sup><sub>i</sub>) + b<sup>(l)</sup><sub>j</sub>
              </div>
            </div>

            {/* Step 2: Non-linear Activation */}
            <div className="bg-[#0a0a0a] p-3 rounded-xl border border-[#262626] space-y-1">
              <div className="text-[#50e3c2] font-bold text-[11px]">
                2. Non-linear Activation Mapping (a)
              </div>
              <p className="text-[11px] text-[#888888] font-sans">
                Applies non-linear activation function σ:
              </p>
              <div className="text-[#50e3c2] text-xs font-mono">
                a<sup>(l)</sup><sub>j</sub> = σ( z<sup>(l)</sup><sub>j</sub> )
              </div>
            </div>

            {/* Step 3: Gradient Descent Update */}
            <div className="bg-[#0a0a0a] p-3 rounded-xl border border-[#262626] space-y-1">
              <div className="text-[#ff0080] font-bold text-[11px]">
                3. Backpropagation Gradient Descent
              </div>
              <p className="text-[11px] text-[#888888] font-sans">
                Adjusts weight parameters proportionally to error derivative:
              </p>
              <div className="text-white text-xs font-mono">
                W<sup>(l)</sup><sub>new</sub> = W<sup>(l)</sup><sub>old</sub> - η · (∂L / ∂W<sup>(l)</sup>)
              </div>
            </div>
          </div>
        </div>

        <div className="pt-2.5 border-t border-[#262626] text-[10px] text-[#888888] font-mono flex justify-between">
          <span>Backprop Chain Rule</span>
          <span>Zero external framework dependencies</span>
        </div>
      </div>
    </div>
  );
};
