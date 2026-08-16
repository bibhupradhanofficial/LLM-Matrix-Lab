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

  const handlePrev = () => {
    setSampleIndex((sampleIndex - 1 + totalSamples) % totalSamples);
  };

  const handleNext = () => {
    setSampleIndex((sampleIndex + 1) % totalSamples);
  };

  const currentLabel = dataset.sampleLabels?.[sampleIndex] || `Sample #${sampleIndex + 1}`;

  return (
    <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
      {/* CARD 1: Data Sample & Prediction Distribution */}
      <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col justify-between space-y-4">
        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
          <div>
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
              Data Sample Inspection
            </span>
            <h3 className="text-sm sm:text-base font-bold text-gray-900 mt-0.5">
              {currentLabel}
            </h3>
          </div>

          {/* Stepper Buttons */}
          <div className="flex items-center gap-1">
            <button
              onClick={handlePrev}
              className="w-7 h-7 rounded bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold flex items-center justify-center transition-colors"
              title="Previous Sample"
            >
              ‹
            </button>
            <span className="text-xs font-mono font-bold text-gray-700 px-2">
              {sampleIndex + 1} / {totalSamples}
            </span>
            <button
              onClick={handleNext}
              className="w-7 h-7 rounded bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold flex items-center justify-center transition-colors"
              title="Next Sample"
            >
              ›
            </button>
          </div>
        </div>

        {/* Inputs & Targets Table */}
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="bg-gray-50 p-3 rounded-xl border border-gray-200">
            <span className="font-semibold text-gray-500 uppercase tracking-wider block mb-1">
              Sample Inputs (x)
            </span>
            <div className="space-y-1 font-mono">
              {snapshot.inputs.map((val, i) => (
                <div key={i} className="flex justify-between text-gray-700">
                  <span className="text-gray-400">{dataset.inputNames[i] || `x${i + 1}`}:</span>
                  <span className="font-bold">{val.toFixed(3)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-gray-50 p-3 rounded-xl border border-gray-200">
            <span className="font-semibold text-gray-500 uppercase tracking-wider block mb-1">
              Target Output (y)
            </span>
            <div className="space-y-1 font-mono">
              {snapshot.targets.map((val, i) => (
                <div key={i} className="flex justify-between text-gray-700">
                  <span className="text-gray-400">{dataset.outputNames[i] || `y${i + 1}`}:</span>
                  <span className="font-bold text-indigo-600">{val.toFixed(3)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Prediction Probabilities Confidence Bar */}
        <div className="space-y-2 pt-2 border-t border-gray-100">
          <span className="text-xs font-semibold text-gray-700 uppercase tracking-wide block">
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
                    <span className="font-medium text-gray-700">
                      {label} {targetVal > 0.5 && <strong className="text-emerald-600 text-[10px] ml-1">(Target)</strong>}
                    </span>
                    <span className="font-bold text-indigo-600">{pct.toFixed(1)}%</span>
                  </div>
                  <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-300 rounded-full"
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
      <div className="bg-slate-900 text-white border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm space-y-4 font-mono text-xs flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
            <span className="text-xs font-bold text-indigo-400 uppercase tracking-wide">
              Step by Step Mathematical Breakdown
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300">
              Loss: {snapshot.loss.toFixed(6)}
            </span>
          </div>

          <div className="space-y-3 text-slate-300">
            {/* Step 1: Forward Weighted Sum */}
            <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-1">
              <div className="text-amber-400 font-bold text-[11px]">
                1. Linear Weighted Combination (z)
              </div>
              <p className="text-[11px] text-slate-400 font-sans">
                For each neuron j in layer l:
              </p>
              <div className="text-indigo-300 text-xs">
                z<sup>(l)</sup><sub>j</sub> = ∑ (W<sup>(l)</sup><sub>j,i</sub> · a<sup>(l-1)</sup><sub>i</sub>) + b<sup>(l)</sup><sub>j</sub>
              </div>
            </div>

            {/* Step 2: Non-linear Activation */}
            <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-1">
              <div className="text-emerald-400 font-bold text-[11px]">
                2. Non-linear Activation Mapping (a)
              </div>
              <p className="text-[11px] text-slate-400 font-sans">
                Applies non-linear activation function σ:
              </p>
              <div className="text-emerald-300 text-xs">
                a<sup>(l)</sup><sub>j</sub> = σ( z<sup>(l)</sup><sub>j</sub> )
              </div>
            </div>

            {/* Step 3: Gradient Descent Update */}
            <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-1">
              <div className="text-indigo-400 font-bold text-[11px]">
                3. Backpropagation Gradient Descent
              </div>
              <p className="text-[11px] text-slate-400 font-sans">
                Adjusts weight parameters proportionally to error derivative:
              </p>
              <div className="text-slate-200 text-xs">
                W<sup>(l)</sup><sub>new</sub> = W<sup>(l)</sup><sub>old</sub> - η · (∂L / ∂W<sup>(l)</sup>)
              </div>
            </div>
          </div>
        </div>

        <div className="pt-2 border-t border-slate-800 text-[10px] text-slate-500 font-sans flex justify-between">
          <span>Backprop Chain Rule</span>
          <span>Zero external framework dependencies</span>
        </div>
      </div>
    </div>
  );
};
