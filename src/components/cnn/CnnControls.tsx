import React, { useState } from 'react';
import { CNN_DATASETS, CNN_FILTERS, FilterDef, SampleImage } from '../../lib/cnn/cnnData';
import { ActivationFunction, PaddingMode, ColormapMode } from '../../lib/cnn/cnnEngine';

interface CnnControlsProps {
  datasetKey: string;
  onChangeDataset: (key: string) => void;
  selectedSample: SampleImage;
  onSelectSample: (sample: SampleImage) => void;
  selectedFilter: FilterDef;
  onSelectFilter: (filter: FilterDef) => void;
  onUpdateCustomKernel: (matrix: number[][]) => void;

  stride: number;
  onChangeStride: (stride: number) => void;
  padding: PaddingMode;
  onChangePadding: (padding: PaddingMode) => void;
  activation: ActivationFunction;
  onChangeActivation: (act: ActivationFunction) => void;
  colormap: ColormapMode;
  onChangeColormap: (cm: ColormapMode) => void;

  isPlaying: boolean;
  onTogglePlay: () => void;
  onStepPrev: () => void;
  onStepNext: () => void;
  onReset: () => void;
  speed: number;
  onChangeSpeed: (speed: number) => void;

  onOpenDrawModal: () => void;
}

export const CnnControls: React.FC<CnnControlsProps> = ({
  datasetKey,
  onChangeDataset,
  selectedSample,
  onSelectSample,
  selectedFilter,
  onSelectFilter,
  onUpdateCustomKernel,
  stride,
  onChangeStride,
  padding,
  onChangePadding,
  activation,
  onChangeActivation,
  colormap,
  onChangeColormap,
  isPlaying,
  onTogglePlay,
  onStepPrev,
  onStepNext,
  onReset,
  speed,
  onChangeSpeed,
  onOpenDrawModal,
}) => {
  const [showCustomModal, setShowCustomModal] = useState<boolean>(false);
  const [customMatrix, setCustomMatrix] = useState<number[][]>(() =>
    selectedFilter.id === 'custom'
      ? selectedFilter.matrix.map((r) => [...r])
      : [
          [0, 0, 0],
          [0, 1, 0],
          [0, 0, 0],
        ]
  );

  const currentDataset = CNN_DATASETS[datasetKey] || CNN_DATASETS.mnist;

  const handleCustomMatrixChange = (r: number, c: number, val: number) => {
    const updated = customMatrix.map((row, ri) =>
      row.map((cell, ci) => (ri === r && ci === c ? val : cell))
    );
    setCustomMatrix(updated);
    onUpdateCustomKernel(updated);
  };

  return (
    <div className="w-full h-full space-y-4 rounded-xl border border-[#ebebeb] bg-white p-4 sm:p-5 shadow-xs flex flex-col justify-between">
      {/* Top Bar Controls Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
        {/* 1. Dataset Selector */}
        <div className="flex flex-col gap-1">
          <label className="text-[11px] font-mono font-medium text-[#666666]">Dataset</label>
          <select
            value={datasetKey}
            onChange={(e) => onChangeDataset(e.target.value)}
            className="w-full rounded-lg border border-[#ebebeb] bg-[#fafafa] px-2.5 py-1.5 text-xs font-medium text-[#171717] hover:border-[#a1a1a1] focus:border-[#171717] focus:outline-none transition-all cursor-pointer"
          >
            <option value="mnist">MNIST Digits (0-9)</option>
            <option value="fashion_mnist">Fashion MNIST</option>
            <option value="geometric_shapes">Geometric Patterns</option>
          </select>
        </div>

        {/* 2. Sample Image Selector */}
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between">
            <label className="text-[11px] font-mono font-medium text-[#666666]">Sample</label>
            <button
              type="button"
              onClick={onOpenDrawModal}
              className="text-[10px] font-mono font-semibold text-[#0070f3] hover:underline"
            >
              ✏️ Draw / Upload
            </button>
          </div>
          <select
            value={selectedSample.id}
            onChange={(e) => {
              const s = currentDataset.samples.find((item) => item.id === e.target.value);
              if (s) onSelectSample(s);
            }}
            className="w-full rounded-lg border border-[#ebebeb] bg-[#fafafa] px-2.5 py-1.5 text-xs font-medium text-[#171717] hover:border-[#a1a1a1] focus:border-[#171717] focus:outline-none transition-all cursor-pointer"
          >
            {currentDataset.samples.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        {/* 3. Filter Kernel Selector */}
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between">
            <label className="text-[11px] font-mono font-medium text-[#666666]">Filter Kernel</label>
            {selectedFilter.id === 'custom' && (
              <button
                type="button"
                onClick={() => setShowCustomModal(true)}
                className="text-[10px] font-mono font-semibold text-[#0070f3] hover:underline"
              >
                ⚙️ Edit Weights
              </button>
            )}
          </div>
          <select
            value={selectedFilter.id}
            onChange={(e) => {
              const f = CNN_FILTERS.find((item) => item.id === e.target.value);
              if (f) onSelectFilter(f);
            }}
            className="w-full rounded-lg border border-[#ebebeb] bg-[#fafafa] px-2.5 py-1.5 text-xs font-medium text-[#171717] hover:border-[#a1a1a1] focus:border-[#171717] focus:outline-none transition-all cursor-pointer"
          >
            <optgroup label="Edge Detection">
              {CNN_FILTERS.filter((f) => f.category === 'Edge').map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </optgroup>
            <optgroup label="Prewitt Operators">
              {CNN_FILTERS.filter((f) => f.category === 'Prewitt').map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </optgroup>
            <optgroup label="Sobel Operators">
              {CNN_FILTERS.filter((f) => f.category === 'Sobel').map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </optgroup>
            <optgroup label="Sharpen & Blur">
              {CNN_FILTERS.filter((f) => f.category === 'Sharpen & Blur').map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </optgroup>
            <optgroup label="Morphological & Other">
              {CNN_FILTERS.filter((f) => f.category === 'Morphological').map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </optgroup>
            <optgroup label="Interactive">
              {CNN_FILTERS.filter((f) => f.category === 'Custom').map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </optgroup>
          </select>
        </div>

        {/* 4. Stride & Padding */}
        <div className="flex flex-col gap-1">
          <label className="text-[11px] font-mono font-medium text-[#666666]">Stride & Padding</label>
          <div className="flex items-center gap-1.5">
            <select
              value={stride}
              onChange={(e) => onChangeStride(Number(e.target.value))}
              className="w-1/2 rounded-lg border border-[#ebebeb] bg-[#fafafa] px-2 py-1.5 text-xs font-medium text-[#171717] hover:border-[#a1a1a1] focus:border-[#171717] focus:outline-none transition-all cursor-pointer"
            >
              <option value={1}>S: 1</option>
              <option value={2}>S: 2</option>
            </select>
            <select
              value={padding}
              onChange={(e) => onChangePadding(e.target.value as PaddingMode)}
              className="w-1/2 rounded-lg border border-[#ebebeb] bg-[#fafafa] px-2 py-1.5 text-xs font-medium text-[#171717] hover:border-[#a1a1a1] focus:border-[#171717] focus:outline-none transition-all cursor-pointer"
            >
              <option value="valid">Valid (0)</option>
              <option value="same">Same (1)</option>
            </select>
          </div>
        </div>

        {/* 5. Activation & Colormap */}
        <div className="flex flex-col gap-1">
          <label className="text-[11px] font-mono font-medium text-[#666666]">Activation</label>
          <select
            value={activation}
            onChange={(e) => onChangeActivation(e.target.value as ActivationFunction)}
            className="w-full rounded-lg border border-[#ebebeb] bg-[#fafafa] px-2.5 py-1.5 text-xs font-medium text-[#171717] hover:border-[#a1a1a1] focus:border-[#171717] focus:outline-none transition-all cursor-pointer"
          >
            <option value="linear">Linear (None)</option>
            <option value="relu">ReLU (max(0, x))</option>
            <option value="leaky_relu">Leaky ReLU</option>
            <option value="tanh">Tanh (-1..1)</option>
            <option value="sigmoid">Sigmoid (0..1)</option>
          </select>
        </div>

        {/* 6. Colormap */}
        <div className="flex flex-col gap-1">
          <label className="text-[11px] font-mono font-medium text-[#666666]">Colormap</label>
          <select
            value={colormap}
            onChange={(e) => onChangeColormap(e.target.value as ColormapMode)}
            className="w-full rounded-lg border border-[#ebebeb] bg-[#fafafa] px-2.5 py-1.5 text-xs font-medium text-[#171717] hover:border-[#a1a1a1] focus:border-[#171717] focus:outline-none transition-all cursor-pointer"
          >
            <option value="deeplizard">Red-Blue</option>
            <option value="viridis">Viridis</option>
            <option value="magma">Magma</option>
            <option value="grayscale">Grayscale</option>
          </select>
        </div>
      </div>

      {/* Playback Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#ebebeb] pt-3">
        <div className="flex items-center gap-2">
          {/* Play/Pause Button */}
          <button
            type="button"
            onClick={onTogglePlay}
            className={`flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-semibold text-white shadow-xs transition-all ${
              isPlaying
                ? 'bg-[#ff3344] hover:bg-[#ee2233]'
                : 'bg-[#171717] hover:bg-[#262626]'
            }`}
          >
            <span>{isPlaying ? '⏸ Pause' : '▶ Play'}</span>
          </button>

          {/* Step Controls */}
          <button
            type="button"
            onClick={onStepPrev}
            disabled={isPlaying}
            className="rounded-lg border border-[#ebebeb] bg-white px-3 py-1.5 text-xs font-medium text-[#171717] hover:bg-[#fafafa] disabled:opacity-40 transition-all"
          >
            ← Step
          </button>
          <button
            type="button"
            onClick={onStepNext}
            disabled={isPlaying}
            className="rounded-lg border border-[#ebebeb] bg-white px-3 py-1.5 text-xs font-medium text-[#171717] hover:bg-[#fafafa] disabled:opacity-40 transition-all"
          >
            Step →
          </button>
          <button
            type="button"
            onClick={onReset}
            className="rounded-lg border border-[#ebebeb] bg-white px-3 py-1.5 text-xs font-medium text-[#666666] hover:bg-[#fafafa] hover:text-[#171717] transition-all"
          >
            ↺ Reset
          </button>
        </div>

        {/* Speed Multiplier Buttons */}
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-mono text-[#666666]">Speed:</span>
          {[
            { label: '0.5x', val: 5 },
            { label: '1x', val: 12 },
            { label: '2x', val: 25 },
            { label: '5x', val: 50 },
            { label: 'Max', val: 120 },
          ].map((s) => (
            <button
              key={s.label}
              type="button"
              onClick={() => onChangeSpeed(s.val)}
              className={`rounded-md px-2 py-1 text-[11px] font-mono font-medium transition-all ${
                speed === s.val
                  ? 'bg-[#171717] text-white shadow-xs'
                  : 'border border-[#ebebeb] bg-white text-[#666666] hover:bg-[#fafafa]'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Custom Filter Matrix Modal */}
      {showCustomModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-xl border border-[#ebebeb] bg-white p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#ebebeb] pb-3">
              <h4 className="text-sm font-semibold text-[#171717]">Edit Custom 3×3 Filter Weights</h4>
              <button
                onClick={() => setShowCustomModal(false)}
                className="text-[#888888] hover:text-[#171717]"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2 py-2">
              {customMatrix.map((row, r) =>
                row.map((val, c) => (
                  <input
                    key={`cm-${r}-${c}`}
                    type="number"
                    step="0.1"
                    value={val}
                    onChange={(e) => handleCustomMatrixChange(r, c, parseFloat(e.target.value) || 0)}
                    className="h-10 rounded border border-[#ebebeb] bg-[#fafafa] text-center font-mono text-xs font-semibold text-[#171717] focus:border-[#0070f3] focus:bg-white focus:outline-none"
                  />
                ))
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  const reset = [
                    [0, 0, 0],
                    [0, 1, 0],
                    [0, 0, 0],
                  ];
                  setCustomMatrix(reset);
                  onUpdateCustomKernel(reset);
                }}
                className="rounded-lg border border-[#ebebeb] px-3 py-1.5 text-xs text-[#666666] hover:bg-[#fafafa]"
              >
                Reset to Identity
              </button>
              <button
                type="button"
                onClick={() => setShowCustomModal(false)}
                className="rounded-lg bg-[#171717] px-4 py-1.5 text-xs font-medium text-white shadow-xs hover:bg-[#262626]"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
