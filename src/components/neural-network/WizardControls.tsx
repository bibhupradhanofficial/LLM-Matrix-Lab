import React from 'react';
import { DATASETS, DatasetDef } from '../../lib/neural-network/datasets';
import { ActivationType } from '../../lib/neural-network/engine';

interface WizardControlsProps {
  currentStep: number;
  setStep: (step: number) => void;
  selectedDataset: DatasetDef;
  onSelectDataset: (dataset: DatasetDef) => void;
  hiddenSizes: number[];
  setHiddenSizes: (sizes: number[]) => void;
  hiddenActivation: ActivationType;
  setHiddenActivation: (act: ActivationType) => void;
  learningRate: number;
  setLearningRate: (lr: number) => void;
  isTraining: boolean;
  onToggleTraining: () => void;
  onStepEpoch: () => void;
  onReset: () => void;
  epoch: number;
  epochSpeed: number;
  setEpochSpeed: (speed: number) => void;
}

export const WizardControls: React.FC<WizardControlsProps> = ({
  currentStep,
  setStep,
  selectedDataset,
  onSelectDataset,
  hiddenSizes,
  setHiddenSizes,
  hiddenActivation,
  setHiddenActivation,
  learningRate,
  setLearningRate,
  isTraining,
  onToggleTraining,
  onStepEpoch,
  onReset,
  epoch,
  epochSpeed,
  setEpochSpeed,
}) => {
  const steps = [
    { num: 1, label: 'Pick Dataset' },
    { num: 2, label: 'Configure Network' },
    { num: 3, label: 'Initialize' },
    { num: 4, label: 'Train' },
  ];

  // Calculate total learnable parameters
  const layerSizes = [selectedDataset.inputSize, ...hiddenSizes, selectedDataset.outputSize];
  let totalParams = 0;
  for (let i = 0; i < layerSizes.length - 1; i++) {
    totalParams += layerSizes[i] * layerSizes[i + 1] + layerSizes[i + 1];
  }

  const handleAddHiddenLayer = () => {
    if (hiddenSizes.length < 4) {
      setHiddenSizes([...hiddenSizes, 4]);
    }
  };

  const handleRemoveHiddenLayer = () => {
    if (hiddenSizes.length > 1) {
      setHiddenSizes(hiddenSizes.slice(0, -1));
    }
  };

  const handleUpdateLayerNeurons = (index: number, count: number) => {
    const next = [...hiddenSizes];
    next[index] = Math.max(1, Math.min(8, count));
    setHiddenSizes(next);
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6">
      {/* Step Indicator Header */}
      <div className="flex items-center justify-between overflow-x-auto pb-2 border-b border-gray-200">
        <div className="flex items-center gap-2 sm:gap-4 min-w-max">
          {steps.map((step, idx) => {
            const isActive = currentStep === step.num;
            const isCompleted = currentStep > step.num;
            return (
              <React.Fragment key={step.num}>
                <button
                  onClick={() => setStep(step.num)}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-sm ring-2 ring-indigo-200'
                      : isCompleted
                      ? 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                      : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] ${
                      isActive ? 'bg-white/20 text-white' : 'bg-gray-300 text-gray-700'
                    }`}
                  >
                    {step.num}
                  </span>
                  {step.label}
                </button>
                {idx < steps.length - 1 && (
                  <div className="h-px w-6 bg-gray-200 flex-shrink-0" />
                )}
              </React.Fragment>
            );
          })}
        </div>

        <span className="text-xs font-mono font-medium text-gray-500 hidden md:inline-block">
          Epoch: <strong className="text-indigo-600">{epoch}</strong>
        </span>
      </div>

      {/* Wizard Step Body */}
      <div className="bg-white border border-gray-200 rounded-2xl p-5 sm:p-6 shadow-sm transition-all">
        {/* STEP 1: PICK DATASET */}
        {currentStep === 1 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Choose a dataset</h2>
              <p className="text-xs sm:text-sm text-gray-500 mt-1">
                The dataset defines what problem the neural network learns to solve.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {Object.values(DATASETS).map((ds) => {
                const isSelected = selectedDataset.id === ds.id;
                return (
                  <button
                    key={ds.id}
                    onClick={() => onSelectDataset(ds)}
                    className={`text-left p-4 rounded-xl border-2 transition-all flex flex-col justify-between ${
                      isSelected
                        ? 'border-indigo-600 bg-indigo-50/50 shadow-sm'
                        : 'border-gray-200 bg-white hover:border-indigo-300 hover:bg-indigo-50/20'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="font-bold text-sm text-gray-900 capitalize font-mono">
                          {ds.name}
                        </span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                            ds.type === 'regression'
                              ? 'bg-amber-100 text-amber-800'
                              : ds.type === 'mnist'
                              ? 'bg-purple-100 text-purple-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {ds.type}
                        </span>
                      </div>
                      <p className="text-xs text-gray-600 leading-relaxed">
                        {ds.description}
                      </p>
                    </div>

                    <div className="mt-3 pt-2 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-400">
                      <span>{ds.inputSize} inputs → {ds.outputSize} outputs</span>
                      <span>{ds.inputs.length} samples</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Selected Dataset Detail Box */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs space-y-2">
              <div className="flex flex-wrap gap-y-2 justify-between">
                <div>
                  <span className="font-semibold text-gray-400 uppercase tracking-wide">Inputs ({selectedDataset.inputSize}):</span>
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {selectedDataset.inputNames.map((name, i) => (
                      <span key={i} className="px-2 py-0.5 rounded bg-white border border-gray-200 text-gray-700">
                        {name}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <span className="font-semibold text-gray-400 uppercase tracking-wide">Outputs ({selectedDataset.outputSize}):</span>
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {selectedDataset.outputNames.map((name, i) => (
                      <span key={i} className="px-2 py-0.5 rounded bg-white border border-gray-200 text-gray-700">
                        {name}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setStep(2)}
                className="px-5 py-2 rounded-lg bg-indigo-600 text-white font-medium text-xs sm:text-sm hover:bg-indigo-700 transition-colors shadow-sm"
              >
                Next: Configure Network →
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: CONFIGURE NETWORK */}
        {currentStep === 2 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Configure Neural Network Architecture</h2>
              <p className="text-xs sm:text-sm text-gray-500 mt-1">
                Customize the hidden layers, neuron counts, and activation functions.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Hidden Layers Selector */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-gray-700 uppercase tracking-wide">
                    Hidden Layers ({hiddenSizes.length})
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={handleRemoveHiddenLayer}
                      disabled={hiddenSizes.length <= 1}
                      className="px-2.5 py-1 text-xs rounded bg-gray-100 hover:bg-gray-200 disabled:opacity-40 font-bold text-gray-700"
                    >
                      - Layer
                    </button>
                    <button
                      onClick={handleAddHiddenLayer}
                      disabled={hiddenSizes.length >= 4}
                      className="px-2.5 py-1 text-xs rounded bg-gray-100 hover:bg-gray-200 disabled:opacity-40 font-bold text-gray-700"
                    >
                      + Layer
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  {hiddenSizes.map((neurons, idx) => (
                    <div key={idx} className="bg-gray-50 p-3 rounded-lg border border-gray-200 flex items-center justify-between">
                      <span className="text-xs font-medium text-gray-700">
                        Hidden Layer {idx + 1}
                      </span>
                      <div className="flex items-center gap-3">
                        <input
                          type="range"
                          min="1"
                          max="8"
                          value={neurons}
                          onChange={(e) => handleUpdateLayerNeurons(idx, parseInt(e.target.value))}
                          className="w-24 accent-indigo-600 cursor-pointer"
                        />
                        <span className="w-6 text-center font-mono font-bold text-xs text-indigo-600 bg-white border border-gray-200 py-0.5 rounded">
                          {neurons}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Activation Functions & Hyperparameters */}
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-gray-700 uppercase tracking-wide block mb-2">
                    Hidden Activation Function
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['relu', 'sigmoid', 'tanh'] as ActivationType[]).map((act) => (
                      <button
                        key={act}
                        onClick={() => setHiddenActivation(act)}
                        className={`py-2 px-3 rounded-lg border text-xs font-mono font-bold capitalize transition-all ${
                          hiddenActivation === act
                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                            : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                        }`}
                      >
                        {act}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Architecture Overview */}
                <div className="bg-indigo-50/60 border border-indigo-100 rounded-xl p-4 text-xs space-y-1.5 text-indigo-900">
                  <div className="font-semibold text-indigo-700">Network Shape Overview:</div>
                  <div>
                    Inputs: <strong>{selectedDataset.inputSize}</strong> → Hidden: [
                    <strong>{hiddenSizes.join(', ')}</strong>] → Outputs: <strong>{selectedDataset.outputSize}</strong>
                  </div>
                  <div>
                    Total Parameters: <strong>{totalParams}</strong> (Weights + Biases)
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-between pt-2">
              <button
                onClick={() => setStep(1)}
                className="px-4 py-2 rounded-lg bg-gray-100 text-gray-700 text-xs sm:text-sm font-medium hover:bg-gray-200 transition-colors"
              >
                ← Back
              </button>
              <button
                onClick={() => setStep(3)}
                className="px-5 py-2 rounded-lg bg-indigo-600 text-white font-medium text-xs sm:text-sm hover:bg-indigo-700 transition-colors shadow-sm"
              >
                Next: Initialize →
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: INITIALIZE MODEL */}
        {currentStep === 3 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Initialize Network Parameters</h2>
              <p className="text-xs sm:text-sm text-gray-500 mt-1">
                Initialize random weight matrices and bias vectors before training.
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                <div className="bg-white p-3 rounded-lg border border-gray-200">
                  <div className="text-[10px] text-gray-400 font-semibold uppercase">Dataset</div>
                  <div className="text-sm font-bold text-gray-900 uppercase font-mono mt-0.5">
                    {selectedDataset.name}
                  </div>
                </div>
                <div className="bg-white p-3 rounded-lg border border-gray-200">
                  <div className="text-[10px] text-gray-400 font-semibold uppercase">Activation</div>
                  <div className="text-sm font-bold text-indigo-600 uppercase font-mono mt-0.5">
                    {hiddenActivation}
                  </div>
                </div>
                <div className="bg-white p-3 rounded-lg border border-gray-200">
                  <div className="text-[10px] text-gray-400 font-semibold uppercase">Loss Function</div>
                  <div className="text-sm font-bold text-emerald-600 font-mono uppercase mt-0.5">
                    {selectedDataset.defaultLoss}
                  </div>
                </div>
                <div className="bg-white p-3 rounded-lg border border-gray-200">
                  <div className="text-[10px] text-gray-400 font-semibold uppercase">Total Params</div>
                  <div className="text-sm font-bold text-purple-600 font-mono mt-0.5">
                    {totalParams}
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
                <button
                  onClick={onReset}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 font-semibold text-xs transition-colors flex items-center justify-center gap-2"
                >
                  ↻ Re-Initialize Random Weights
                </button>
                <span className="text-xs text-gray-500">
                  Weights initialized using He/Xavier gaussian distribution.
                </span>
              </div>
            </div>

            <div className="flex justify-between pt-2">
              <button
                onClick={() => setStep(2)}
                className="px-4 py-2 rounded-lg bg-gray-100 text-gray-700 text-xs sm:text-sm font-medium hover:bg-gray-200 transition-colors"
              >
                ← Back
              </button>
              <button
                onClick={() => setStep(4)}
                className="px-6 py-2 rounded-lg bg-indigo-600 text-white font-medium text-xs sm:text-sm hover:bg-indigo-700 transition-colors shadow-sm"
              >
                Next: Start Training →
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: TRAIN & CONTROLS */}
        {currentStep === 4 && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900">Training Controls</h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Execute gradient descent epoch updates and watch weights reorganize.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={onToggleTraining}
                  className={`px-5 py-2 rounded-lg font-bold text-xs sm:text-sm shadow-sm transition-all flex items-center gap-2 ${
                    isTraining
                      ? 'bg-amber-500 hover:bg-amber-600 text-white'
                      : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  }`}
                >
                  {isTraining ? '❚❚ Pause Training' : '▶ Play Training'}
                </button>

                <button
                  onClick={onStepEpoch}
                  disabled={isTraining}
                  className="px-3.5 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 disabled:opacity-40 text-gray-700 font-semibold text-xs transition-colors"
                >
                  Step 1 Epoch
                </button>

                <button
                  onClick={onReset}
                  className="px-3.5 py-2 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-600 font-medium text-xs transition-colors"
                >
                  Reset
                </button>
              </div>
            </div>

            {/* Sliders Bar */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-gray-50 p-4 rounded-xl border border-gray-200 text-xs">
              <div>
                <div className="flex justify-between text-gray-700 font-semibold mb-1">
                  <span>Learning Rate (η):</span>
                  <span className="font-mono text-indigo-600">{learningRate.toFixed(3)}</span>
                </div>
                <input
                  type="range"
                  min="0.005"
                  max="0.5"
                  step="0.005"
                  value={learningRate}
                  onChange={(e) => setLearningRate(parseFloat(e.target.value))}
                  className="w-full accent-indigo-600 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-gray-700 font-semibold mb-1">
                  <span>Training Speed:</span>
                  <span className="font-mono text-indigo-600">{epochSpeed} epochs/sec</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="50"
                  step="1"
                  value={epochSpeed}
                  onChange={(e) => setEpochSpeed(parseInt(e.target.value))}
                  className="w-full accent-indigo-600 cursor-pointer"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
