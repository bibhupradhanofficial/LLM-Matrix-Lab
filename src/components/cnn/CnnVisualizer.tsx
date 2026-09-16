import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { CNN_DATASETS, CNN_FILTERS, FilterDef, SampleImage } from '../../lib/cnn/cnnData';
import {
  computeFullConvolution,
  computeStepDetails,
  ActivationFunction,
  PaddingMode,
  ColormapMode,
  ConvolutionOutput,
  ConvolveStepResult,
} from '../../lib/cnn/cnnEngine';
import { CnnControls } from './CnnControls';
import { CnnMatrixOperation } from './CnnMatrixOperation';
import { CnnGrids } from './CnnGrids';
import { CnnDrawCanvas } from './CnnDrawCanvas';
import { CnnEducationalGuide } from './CnnEducationalGuide';

export const CnnVisualizer: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Configuration States
  const [datasetKey, setDatasetKey] = useState<string>('mnist');
  const [selectedSample, setSelectedSample] = useState<SampleImage>(
    () => CNN_DATASETS.mnist.samples[0]
  );
  const [selectedFilter, setSelectedFilter] = useState<FilterDef>(
    () => CNN_FILTERS[0] // Top Edge Filter
  );
  const [customKernel, setCustomKernel] = useState<number[][]>([
    [0, 0, 0],
    [0, 1, 0],
    [0, 0, 0],
  ]);

  const [stride, setStride] = useState<number>(1);
  const [padding, setPadding] = useState<PaddingMode>('valid');
  const [activation, setActivation] = useState<ActivationFunction>('linear');
  const [colormap, setColormap] = useState<ColormapMode>('deeplizard');

  // Interactive Cursor Position
  const [cursorPos, setCursorPos] = useState<{ r: number; c: number }>({ r: 0, c: 0 });

  // Playback & Animation
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(12); // steps per sec
  const [showDrawModal, setShowDrawModal] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  const timerRef = useRef<number | null>(null);
  const lastStepTimeRef = useRef<number>(0);

  // Active Kernel Matrix (uses customKernel if 'custom' is selected)
  const activeKernel = useMemo(() => {
    if (selectedFilter.id === 'custom') {
      return customKernel;
    }
    return selectedFilter.matrix;
  }, [selectedFilter, customKernel]);

  // Compute Full Convolution Map
  const convOutput: ConvolutionOutput = useMemo(() => {
    return computeFullConvolution(
      selectedSample.grid,
      activeKernel,
      stride,
      padding,
      activation,
      selectedFilter.bias ?? 0
    );
  }, [selectedSample.grid, activeKernel, stride, padding, activation, selectedFilter.bias]);

  // Bounds Check Cursor on Output Dimensions Change
  useEffect(() => {
    setCursorPos((prev) => {
      const maxR = Math.max(0, convOutput.outHeight - 1);
      const maxC = Math.max(0, convOutput.outWidth - 1);
      return {
        r: Math.min(prev.r, maxR),
        c: Math.min(prev.c, maxC),
      };
    });
  }, [convOutput.outHeight, convOutput.outWidth]);

  // Step Calculation Details for Current Cursor
  const stepResult: ConvolveStepResult | null = useMemo(() => {
    if (convOutput.outHeight === 0 || convOutput.outWidth === 0) return null;
    const safeR = Math.max(0, Math.min(convOutput.outHeight - 1, cursorPos.r));
    const safeC = Math.max(0, Math.min(convOutput.outWidth - 1, cursorPos.c));
    return computeStepDetails(convOutput, safeR, safeC);
  }, [convOutput, cursorPos]);

  // Step Navigation Handlers
  const handleStepNext = useCallback(() => {
    setCursorPos((prev) => {
      let nextC = prev.c + 1;
      let nextR = prev.r;
      if (nextC >= convOutput.outWidth) {
        nextC = 0;
        nextR += 1;
      }
      if (nextR >= convOutput.outHeight) {
        nextR = 0;
        nextC = 0;
      }
      return { r: nextR, c: nextC };
    });
  }, [convOutput.outWidth, convOutput.outHeight]);

  const handleStepPrev = useCallback(() => {
    setCursorPos((prev) => {
      let nextC = prev.c - 1;
      let nextR = prev.r;
      if (nextC < 0) {
        nextC = convOutput.outWidth - 1;
        nextR -= 1;
      }
      if (nextR < 0) {
        nextR = convOutput.outHeight - 1;
        nextC = convOutput.outWidth - 1;
      }
      return { r: Math.max(0, nextR), c: Math.max(0, nextC) };
    });
  }, [convOutput.outWidth, convOutput.outHeight]);

  const handleReset = useCallback(() => {
    setIsPlaying(false);
    setCursorPos({ r: 0, c: 0 });
  }, []);

  // Animation Loop for Auto-Play
  useEffect(() => {
    if (!isPlaying) {
      if (timerRef.current) cancelAnimationFrame(timerRef.current);
      return;
    }

    const loop = (timestamp: number) => {
      const interval = 1000 / speed;
      if (timestamp - lastStepTimeRef.current >= interval) {
        handleStepNext();
        lastStepTimeRef.current = timestamp;
      }
      timerRef.current = requestAnimationFrame(loop);
    };

    timerRef.current = requestAnimationFrame(loop);
    return () => {
      if (timerRef.current) cancelAnimationFrame(timerRef.current);
    };
  }, [isPlaying, speed, handleStepNext]);

  // Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if (e.code === 'Space') {
        e.preventDefault();
        setIsPlaying((prev) => !prev);
      } else if (e.code === 'ArrowRight' || e.code === 'ArrowDown') {
        e.preventDefault();
        handleStepNext();
      } else if (e.code === 'ArrowLeft' || e.code === 'ArrowUp') {
        e.preventDefault();
        handleStepPrev();
      } else if (e.code === 'KeyR') {
        e.preventDefault();
        handleReset();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleStepNext, handleStepPrev, handleReset]);

  // Fullscreen Mode Toggle
  const handleToggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const fsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', fsChange);
    return () => document.removeEventListener('fullscreenchange', fsChange);
  }, []);

  // Handle Dataset Change
  const handleChangeDataset = (key: string) => {
    setDatasetKey(key);
    const d = CNN_DATASETS[key] || CNN_DATASETS.mnist;
    setSelectedSample(d.samples[0]);
    setCursorPos({ r: 0, c: 0 });
  };

  // Handle Custom Drawing Application
  const handleApplyDrawing = (grid: number[][]) => {
    const customSample: SampleImage = {
      id: `custom_${Date.now()}`,
      label: 'Custom Drawing / Upload',
      category: 'User Custom',
      grid,
    };
    setSelectedSample(customSample);
    setShowDrawModal(false);
    setCursorPos({ r: 0, c: 0 });
  };

  return (
    <div
      ref={containerRef}
      className={`w-full space-y-6 ${
        isFullscreen ? 'bg-white p-6 overflow-y-auto min-h-screen' : ''
      }`}
    >
      {/* 1. CONTROLS & FROBENIUS INNER PRODUCT SECTION (1:2 RATIO) */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 w-full items-stretch">
        <div className="lg:col-span-1 flex flex-col">
          <CnnControls
            datasetKey={datasetKey}
            onChangeDataset={handleChangeDataset}
            selectedSample={selectedSample}
            onSelectSample={(s) => {
              setSelectedSample(s);
              setCursorPos({ r: 0, c: 0 });
            }}
            selectedFilter={selectedFilter}
            onSelectFilter={(f) => {
              setSelectedFilter(f);
              setCursorPos({ r: 0, c: 0 });
            }}
            onUpdateCustomKernel={(matrix) => setCustomKernel(matrix)}
            stride={stride}
            onChangeStride={setStride}
            padding={padding}
            onChangePadding={setPadding}
            activation={activation}
            onChangeActivation={setActivation}
            colormap={colormap}
            onChangeColormap={setColormap}
            isPlaying={isPlaying}
            onTogglePlay={() => setIsPlaying((p) => !p)}
            onStepPrev={handleStepPrev}
            onStepNext={handleStepNext}
            onReset={handleReset}
            speed={speed}
            onChangeSpeed={setSpeed}
            onOpenDrawModal={() => setShowDrawModal(true)}
          />
        </div>

        <div className="lg:col-span-2 flex flex-col">
          <CnnMatrixOperation
            stepResult={stepResult}
            activeFilterName={selectedFilter.name}
          />
        </div>
      </section>

      {/* 3. DUAL INTERACTIVE HEATMAP GRIDS */}
      <CnnGrids
        inputImage={selectedSample.grid}
        convOutput={convOutput}
        stepResult={stepResult}
        colormap={colormap}
        onSelectOutputCell={(r, c) => setCursorPos({ r, c })}
      />

      {/* 4. CUSTOM DRAWING / UPLOAD MODAL */}
      {showDrawModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <CnnDrawCanvas
            onApplyDrawing={handleApplyDrawing}
            onCancel={() => setShowDrawModal(false)}
          />
        </div>
      )}

      {/* 5. EDUCATIONAL GUIDE & TECHNICAL THEORY */}
      <CnnEducationalGuide />
    </div>
  );
};
