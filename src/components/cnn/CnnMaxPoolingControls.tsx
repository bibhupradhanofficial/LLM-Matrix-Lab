import React from 'react';
import { CNN_DATASETS, SampleImage } from '../../lib/cnn/cnnData';
import { ColormapMode } from '../../lib/cnn/cnnEngine';

interface CnnMaxPoolingControlsProps {
  datasetKey: string;
  onChangeDataset: (key: string) => void;
  selectedSample: SampleImage;
  onSelectSample: (sample: SampleImage) => void;

  filterHeight: number;
  onChangeFilterHeight: (h: number) => void;
  filterWidth: number;
  onChangeFilterWidth: (w: number) => void;
  verticalStride: number;
  onChangeVerticalStride: (vs: number) => void;
  horizontalStride: number;
  onChangeHorizontalStride: (hs: number) => void;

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

export const CnnMaxPoolingControls: React.FC<CnnMaxPoolingControlsProps> = ({
  datasetKey,
  onChangeDataset,
  selectedSample,
  onSelectSample,
  filterHeight,
  onChangeFilterHeight,
  filterWidth,
  onChangeFilterWidth,
  verticalStride,
  onChangeVerticalStride,
  horizontalStride,
  onChangeHorizontalStride,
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
  const currentDataset = CNN_DATASETS[datasetKey] || CNN_DATASETS.mnist;

  // Preset pooling filter buttons (e.g. 2x2, 3x3, 4x4)
  const applyPreset = (h: number, w: number, vs: number, hs: number) => {
    onChangeFilterHeight(h);
    onChangeFilterWidth(w);
    onChangeVerticalStride(vs);
    onChangeHorizontalStride(hs);
  };

  return (
    <div className="w-full h-full space-y-4 rounded-xl border border-[#ebebeb] bg-white p-4 sm:p-5 shadow-xs flex flex-col justify-between">
      {/* Top Bar Controls Grid */}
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

        {/* 3. Pooling Filter Dimensions (Height & Width) */}
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between">
            <label className="text-[11px] font-mono font-medium text-[#666666]">
              Filter Size (H × W)
            </label>
            <div className="flex gap-1 text-[10px] font-mono text-[#0070f3]">
              <button
                type="button"
                onClick={() => applyPreset(2, 2, 2, 2)}
                className="hover:underline"
              >
                2×2 (s:2)
              </button>
              <span>·</span>
              <button
                type="button"
                onClick={() => applyPreset(3, 3, 1, 1)}
                className="hover:underline"
              >
                3×3 (s:1)
              </button>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="flex items-center w-1/2 rounded-lg border border-[#ebebeb] bg-[#fafafa] px-2 py-1 focus-within:border-[#171717]">
              <span className="text-[10px] font-mono text-[#888888] mr-1">H:</span>
              <input
                type="number"
                min={1}
                max={28}
                value={filterHeight}
                onChange={(e) => onChangeFilterHeight(Math.max(1, Math.min(28, parseInt(e.target.value) || 1)))}
                className="w-full bg-transparent text-xs font-medium text-[#171717] focus:outline-none"
              />
            </div>
            <div className="flex items-center w-1/2 rounded-lg border border-[#ebebeb] bg-[#fafafa] px-2 py-1 focus-within:border-[#171717]">
              <span className="text-[10px] font-mono text-[#888888] mr-1">W:</span>
              <input
                type="number"
                min={1}
                max={28}
                value={filterWidth}
                onChange={(e) => onChangeFilterWidth(Math.max(1, Math.min(28, parseInt(e.target.value) || 1)))}
                className="w-full bg-transparent text-xs font-medium text-[#171717] focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* 4. Pooling Strides (Vertical & Horizontal) */}
        <div className="flex flex-col gap-1">
          <label className="text-[11px] font-mono font-medium text-[#666666]">
            Stride (V-Stride × H-Stride)
          </label>
          <div className="flex items-center gap-1.5">
            <div className="flex items-center w-1/2 rounded-lg border border-[#ebebeb] bg-[#fafafa] px-2 py-1 focus-within:border-[#171717]">
              <span className="text-[10px] font-mono text-[#888888] mr-1">V:</span>
              <input
                type="number"
                min={1}
                max={28}
                value={verticalStride}
                onChange={(e) => onChangeVerticalStride(Math.max(1, Math.min(28, parseInt(e.target.value) || 1)))}
                className="w-full bg-transparent text-xs font-medium text-[#171717] focus:outline-none"
              />
            </div>
            <div className="flex items-center w-1/2 rounded-lg border border-[#ebebeb] bg-[#fafafa] px-2 py-1 focus-within:border-[#171717]">
              <span className="text-[10px] font-mono text-[#888888] mr-1">H:</span>
              <input
                type="number"
                min={1}
                max={28}
                value={horizontalStride}
                onChange={(e) => onChangeHorizontalStride(Math.max(1, Math.min(28, parseInt(e.target.value) || 1)))}
                className="w-full bg-transparent text-xs font-medium text-[#171717] focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* 5. Colormap */}
        <div className="flex flex-col gap-1 sm:col-span-2">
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
    </div>
  );
};
