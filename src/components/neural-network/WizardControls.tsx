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

  const [maxUnlockedStep, setMaxUnlockedStep] = React.useState<number>(1);

  const handleNextToStep = (nextStep: number) => {
    setMaxUnlockedStep((prev) => Math.max(prev, nextStep));
    setStep(nextStep);
  };

  const handleDatasetPick = (ds: DatasetDef) => {
    onSelectDataset(ds);
    setMaxUnlockedStep(1);
  };

  return (
    <div className="w-full max-w-[1336px] mx-auto space-y-6">
      {/* Step Indicator Header */}
      <div className="flex items-center justify-between overflow-x-auto pb-2 border-b border-[#ebebeb]">
        <div className="flex items-center gap-2 sm:gap-4 min-w-max">
          {steps.map((step, idx) => {
            const isActive = currentStep === step.num;
            const isCompleted = currentStep > step.num;
            const isUnlocked = step.num <= maxUnlockedStep;

            return (
              <React.Fragment key={step.num}>
                <button
                  type="button"
                  disabled={!isUnlocked || isActive}
                  onClick={() => {
                    if (isUnlocked) setStep(step.num);
                  }}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium font-sans transition-all ${isActive
                    ? 'bg-[#171717] text-white shadow-sm cursor-default'
                    : isCompleted
                      ? 'bg-[#f5f5f5] text-[#171717] hover:bg-[#ebebeb] cursor-pointer'
                      : isUnlocked
                        ? 'bg-white text-[#171717] border border-[#ebebeb] hover:bg-[#fafafa] cursor-pointer'
                        : 'bg-[#fafafa] text-[#a1a1a1] border border-[#ebebeb] opacity-50 cursor-not-allowed'
                    }`}
                  title={
                    isUnlocked
                      ? `Go to ${step.label}`
                      : `Click "Next" to unlock ${step.label}`
                  }
                >
                  <span
                    className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-mono ${isActive
                      ? 'bg-white/20 text-white'
                      : isCompleted
                        ? 'bg-[#ebebeb] text-[#171717]'
                        : isUnlocked
                          ? 'bg-[#ebebeb] text-[#171717]'
                          : 'bg-[#eeeeee] text-[#a1a1a1]'
                      }`}
                  >
                    {step.num}
                  </span>
                  {step.label}
                </button>
                {idx < steps.length - 1 && (
                  <div
                    className={`h-px w-6 flex-shrink-0 transition-colors ${step.num < maxUnlockedStep ? 'bg-[#171717]' : 'bg-[#ebebeb]'
                      }`}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>

        <span className="text-xs font-mono font-medium text-[#4d4d4d] hidden md:inline-block">
          Epoch: <strong className="text-[#0070f3]">{epoch}</strong>
        </span>
      </div>

      {/* Wizard Step Body */}
      <div className="bg-white border border-[#ebebeb] rounded-2xl p-5 sm:p-6 shadow-sm transition-all">
        {/* STEP 1: PICK DATASET */}
        {currentStep === 1 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-xl font-semibold text-[#171717] tracking-tight font-sans">Choose a dataset.</h2>
              <p className="text-xs sm:text-sm text-[#4d4d4d] mt-1 font-sans">
                The dataset defines what problem the neural network learns to solve.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {Object.values(DATASETS).map((ds) => {
                const isSelected = selectedDataset.id === ds.id;
                return (
                  <button
                    key={ds.id}
                    onClick={() => handleDatasetPick(ds)}
                    className={`text-left p-4 rounded-xl border transition-all flex flex-col justify-between ${isSelected
                      ? 'border-[#171717] bg-[#fafafa] shadow-sm'
                      : 'border-[#ebebeb] bg-white hover:border-[#a1a1a1] hover:bg-[#fafafa]'
                      }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="font-semibold text-sm text-[#171717] capitalize font-mono">
                          {ds.name}
                        </span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-medium ${ds.type === 'regression'
                            ? 'bg-[#ffefcf] text-[#ab570a] border border-[#f5a623]/30'
                            : ds.type === 'mnist'
                              ? 'bg-[#d8ccf1] text-[#4c2889] border border-[#7928ca]/30'
                              : 'bg-[#d3e5ff] text-[#0761d1] border border-[#0070f3]/30'
                            }`}
                        >
                          {ds.type}
                        </span>
                      </div>
                      <p className="text-xs text-[#4d4d4d] leading-relaxed font-sans">
                        {ds.description}
                      </p>
                    </div>

                    <div className="mt-3 pt-2 border-t border-[#ebebeb] flex items-center justify-between text-[11px] font-mono text-[#888888]">
                      <span>{ds.inputSize} inputs → {ds.outputSize} outputs</span>
                      <span>{ds.inputs.length} samples</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Selected Dataset Detail Box */}
            <div className="bg-[#fafafa] border border-[#ebebeb] rounded-xl p-4 text-xs space-y-2">
              <div className="flex flex-wrap gap-y-2 justify-between">
                <div>
                  <span className="font-semibold text-[#888888] uppercase tracking-wide font-mono text-[11px]">Inputs ({selectedDataset.inputSize}):</span>
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {selectedDataset.inputNames.map((name, i) => (
                      <span key={i} className="px-2 py-0.5 rounded bg-white border border-[#ebebeb] text-[#171717] font-mono text-[11px]">
                        {name}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <span className="font-semibold text-[#888888] uppercase tracking-wide font-mono text-[11px]">Outputs ({selectedDataset.outputSize}):</span>
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {selectedDataset.outputNames.map((name, i) => (
                      <span key={i} className="px-2 py-0.5 rounded bg-white border border-[#ebebeb] text-[#171717] font-mono text-[11px]">
                        {name}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => handleNextToStep(2)}
                className="px-5 py-2 rounded-full bg-[#171717] text-white font-medium text-xs sm:text-sm hover:bg-black transition-all shadow-sm cursor-pointer"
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
              <h2 className="text-xl font-semibold text-[#171717] tracking-tight font-sans">Configure network architecture.</h2>
              <p className="text-xs sm:text-sm text-[#4d4d4d] mt-1 font-sans">
                Customize the hidden layers, neuron counts, and activation functions.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Hidden Layers Selector */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#171717] font-mono uppercase tracking-wide">
                    Hidden Layers ({hiddenSizes.length})
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleRemoveHiddenLayer}
                      disabled={hiddenSizes.length <= 1}
                      className="px-3 py-1 text-xs rounded-full bg-white border border-[#ebebeb] hover:bg-[#fafafa] disabled:opacity-40 font-medium text-[#171717] cursor-pointer disabled:cursor-not-allowed"
                    >
                      - Layer
                    </button>
                    <button
                      type="button"
                      onClick={handleAddHiddenLayer}
                      disabled={hiddenSizes.length >= 4}
                      className="px-3 py-1 text-xs rounded-full bg-[#171717] text-white hover:bg-black disabled:opacity-40 font-medium cursor-pointer disabled:cursor-not-allowed"
                    >
                      + Layer
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  {hiddenSizes.map((neurons, idx) => (
                    <div key={idx} className="bg-[#fafafa] p-3 rounded-xl border border-[#ebebeb] flex items-center justify-between">
                      <span className="text-xs font-medium text-[#171717] font-sans">
                        Hidden Layer {idx + 1}
                      </span>
                      <div className="flex items-center gap-3">
                        <input
                          type="range"
                          min="1"
                          max="8"
                          value={neurons}
                          onChange={(e) => handleUpdateLayerNeurons(idx, parseInt(e.target.value))}
                          className="w-24 accent-[#171717] cursor-pointer"
                        />
                        <span className="w-6 text-center font-mono font-bold text-xs text-[#0070f3] bg-white border border-[#ebebeb] py-0.5 rounded">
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
                  <label className="text-xs font-semibold text-[#171717] font-mono uppercase tracking-wide block mb-2">
                    Hidden Activation Function
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['relu', 'sigmoid', 'tanh'] as ActivationType[]).map((act) => (
                      <button
                        key={act}
                        type="button"
                        onClick={() => setHiddenActivation(act)}
                        className={`py-2 px-3 rounded-lg border text-xs font-mono font-bold capitalize transition-all cursor-pointer ${hiddenActivation === act
                          ? 'bg-[#171717] text-white border-[#171717] shadow-sm'
                          : 'bg-white text-[#171717] border-[#ebebeb] hover:bg-[#fafafa]'
                          }`}
                      >
                        {act}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Architecture Overview */}
                <div className="bg-[#fafafa] border border-[#ebebeb] rounded-xl p-4 text-xs space-y-1.5 text-[#171717] font-mono">
                  <div className="font-semibold text-[#171717]">Network Shape Overview:</div>
                  <div>
                    Inputs: <strong>{selectedDataset.inputSize}</strong> → Hidden: [
                    <strong>{hiddenSizes.join(', ')}</strong>] → Outputs: <strong>{selectedDataset.outputSize}</strong>
                  </div>
                  <div className="text-[#4d4d4d]">
                    Total Parameters: <strong className="text-[#0070f3]">{totalParams}</strong> (Weights + Biases)
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-4 py-2 rounded-full bg-white border border-[#ebebeb] text-[#171717] text-xs sm:text-sm font-medium hover:bg-[#fafafa] transition-colors cursor-pointer"
              >
                ← Back: Pick Dataset
              </button>
              <button
                type="button"
                onClick={() => handleNextToStep(3)}
                className="px-5 py-2 rounded-full bg-[#171717] text-white font-medium text-xs sm:text-sm hover:bg-black transition-colors shadow-sm cursor-pointer"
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
              <h2 className="text-xl font-semibold text-[#171717] tracking-tight font-sans">Initialize network parameters.</h2>
              <p className="text-xs sm:text-sm text-[#4d4d4d] mt-1 font-sans">
                Initialize random weight matrices and bias vectors before training.
              </p>
            </div>

            <div className="bg-[#fafafa] border border-[#ebebeb] rounded-xl p-5 space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center font-mono">
                <div className="bg-white p-3 rounded-xl border border-[#ebebeb]">
                  <div className="text-[10px] text-[#888888] font-semibold uppercase">Dataset</div>
                  <div className="text-sm font-bold text-[#171717] uppercase mt-0.5">
                    {selectedDataset.name}
                  </div>
                </div>
                <div className="bg-white p-3 rounded-xl border border-[#ebebeb]">
                  <div className="text-[10px] text-[#888888] font-semibold uppercase">Activation</div>
                  <div className="text-sm font-bold text-[#0070f3] uppercase mt-0.5">
                    {hiddenActivation}
                  </div>
                </div>
                <div className="bg-white p-3 rounded-xl border border-[#ebebeb]">
                  <div className="text-[10px] text-[#888888] font-semibold uppercase">Loss Function</div>
                  <div className="text-sm font-bold text-[#50e3c2] uppercase mt-0.5">
                    {selectedDataset.defaultLoss}
                  </div>
                </div>
                <div className="bg-white p-3 rounded-xl border border-[#ebebeb]">
                  <div className="text-[10px] text-[#888888] font-semibold uppercase">Total Params</div>
                  <div className="text-sm font-bold text-[#7928ca] mt-0.5">
                    {totalParams}
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
                <button
                  type="button"
                  onClick={onReset}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-full bg-white hover:bg-[#fafafa] text-[#171717] border border-[#ebebeb] font-medium text-xs transition-colors flex items-center justify-center gap-2 shadow-sm font-sans cursor-pointer"
                >
                  ↻ Re-Initialize Random Weights
                </button>
                <span className="text-xs text-[#888888] font-sans">
                  Weights initialized using He/Xavier gaussian distribution.
                </span>
              </div>
            </div>

            <div className="flex justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-4 py-2 rounded-full bg-white border border-[#ebebeb] text-[#171717] text-xs sm:text-sm font-medium hover:bg-[#fafafa] transition-colors cursor-pointer"
              >
                ← Back: Configure Network
              </button>
              <button
                type="button"
                onClick={() => handleNextToStep(4)}
                className="px-6 py-2 rounded-full bg-[#171717] text-white font-medium text-xs sm:text-sm hover:bg-black transition-colors shadow-sm cursor-pointer"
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
                <h2 className="text-lg font-semibold text-[#171717] font-sans">Training controls.</h2>
                <p className="text-xs text-[#4d4d4d] mt-0.5 font-sans">
                  Execute gradient descent epoch updates and watch weights reorganize.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onToggleTraining}
                  className={`px-5 py-2 rounded-full font-medium text-xs sm:text-sm shadow-sm transition-all flex items-center gap-2 cursor-pointer ${isTraining
                    ? 'bg-[#f5a623] hover:bg-[#ab570a] text-white'
                    : 'bg-[#171717] hover:bg-black text-white'
                    }`}
                >
                  {isTraining ? '❚❚ Pause Training' : '▶ Play Training'}
                </button>

                <button
                  type="button"
                  onClick={onStepEpoch}
                  disabled={isTraining}
                  className="px-3.5 py-2 rounded-full bg-white border border-[#ebebeb] hover:bg-[#fafafa] disabled:opacity-40 text-[#171717] font-medium text-xs transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  Step 1 Epoch
                </button>

                <button
                  type="button"
                  onClick={onReset}
                  className="px-3.5 py-2 rounded-full border border-[#ebebeb] hover:bg-[#fafafa] text-[#888888] font-medium text-xs transition-colors cursor-pointer"
                >
                  Reset
                </button>
              </div>
            </div>

            {/* Sliders Bar */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#fafafa] p-4 rounded-xl border border-[#ebebeb] text-xs font-sans">
              <div>
                <div className="flex justify-between text-[#171717] font-semibold mb-1">
                  <span>Learning Rate (η):</span>
                  <span className="font-mono text-[#0070f3]">{learningRate.toFixed(3)}</span>
                </div>
                <input
                  type="range"
                  min="0.005"
                  max="0.5"
                  step="0.005"
                  value={learningRate}
                  onChange={(e) => setLearningRate(parseFloat(e.target.value))}
                  className="w-full accent-[#171717] cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-[#171717] font-semibold mb-1">
                  <span>Training Speed:</span>
                  <span className="font-mono text-[#0070f3]">{epochSpeed} epochs/sec</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="50"
                  step="1"
                  value={epochSpeed}
                  onChange={(e) => setEpochSpeed(parseInt(e.target.value))}
                  className="w-full accent-[#171717] cursor-pointer"
                />
              </div>
            </div>

            {/* Back Navigation Button in Step 4 */}
            <div className="flex justify-between items-center pt-2 border-t border-[#ebebeb]">
              <button
                type="button"
                onClick={() => setStep(3)}
                className="px-4 py-2 rounded-full bg-white border border-[#ebebeb] text-[#171717] text-xs sm:text-sm font-medium hover:bg-[#fafafa] transition-colors cursor-pointer"
              >
                ← Back: Initialize
              </button>
              <span className="text-xs text-[#888888] font-mono">
                Step 4 of 4: Model training workbench
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
