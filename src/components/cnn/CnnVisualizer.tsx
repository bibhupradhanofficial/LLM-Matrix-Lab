import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { CNN_DATASETS, CNN_FILTERS, FilterDef, SampleImage } from '../../lib/cnn/cnnData';
import {
  computeFullConvolution,
  computeStepDetails,
  computeMaxPooling,
  computeMaxPoolingStepDetails,
  ActivationFunction,
  PaddingMode,
  ColormapMode,
  ConvolutionOutput,
  ConvolveStepResult,
  MaxPoolingOutput,
  MaxPoolingStepResult,
} from '../../lib/cnn/cnnEngine';
import { CnnControls } from './CnnControls';
import { CnnMatrixOperation } from './CnnMatrixOperation';
import { CnnGrids } from './CnnGrids';
import { CnnMaxPoolingControls } from './CnnMaxPoolingControls';
import { CnnMaxPoolingOperation } from './CnnMaxPoolingOperation';
import { CnnMaxPoolingGrids } from './CnnMaxPoolingGrids';
import { CnnDrawCanvas } from './CnnDrawCanvas';
import { CnnEducationalGuide } from './CnnEducationalGuide';

export type CnnWorkbenchTab = 'conv' | 'maxpool';

export const TAB_HASH_MAP: Record<CnnWorkbenchTab, string> = {
  conv: '#convolution-operation',
  maxpool: '#max-pooling',
};

function parseHashToTab(hash: string): CnnWorkbenchTab {
  const clean = hash.replace(/^#/, '').toLowerCase().trim();
  if (['max-pooling', 'maxpooling', 'maxpool', 'pooling', 'pool'].includes(clean)) {
    return 'maxpool';
  }
  return 'conv';
}

export const CnnVisualizer: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Active Tab Mode
  const [activeTab, setActiveTab] = useState<CnnWorkbenchTab>('conv');

  // Handle URL hash routing and browser history navigation
  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Initialize from URL hash on mount
    const initialTab = parseHashToTab(window.location.hash);
    setActiveTab(initialTab);

    // Synchronize tab on back/forward browser navigation
    const handleHashChange = () => {
      const nextTab = parseHashToTab(window.location.hash);
      setActiveTab((prev) => {
        if (prev !== nextTab) {
          if (nextTab === 'conv') {
            setIsPoolPlaying(false);
          } else {
            setIsPlaying(false);
          }
          return nextTab;
        }
        return prev;
      });
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleTabChange = useCallback((newTab: CnnWorkbenchTab) => {
    if (newTab === 'conv') {
      setIsPoolPlaying(false);
    } else {
      setIsPlaying(false);
    }
    setActiveTab(newTab);

    if (typeof window !== 'undefined') {
      const targetHash = TAB_HASH_MAP[newTab];
      if (window.location.hash !== targetHash) {
        history.pushState(null, '', targetHash);
      }
    }
  }, []);

  // Shared Dataset & Sample State
  const [datasetKey, setDatasetKey] = useState<string>('mnist');
  const [selectedSample, setSelectedSample] = useState<SampleImage>(
    () => CNN_DATASETS.mnist.samples[0]
  );
  const [showDrawModal, setShowDrawModal] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // -------------------------------------------------------------
  // CONVOLUTION WORKSPACE STATE
  // -------------------------------------------------------------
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
  const [cursorPos, setCursorPos] = useState<{ r: number; c: number }>({ r: 0, c: 0 });
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(12);

  const convTimerRef = useRef<number | null>(null);
  const convLastStepTimeRef = useRef<number>(0);

  // -------------------------------------------------------------
  // MAX POOLING WORKSPACE STATE
  // -------------------------------------------------------------
  const [poolFilterHeight, setPoolFilterHeight] = useState<number>(2);
  const [poolFilterWidth, setPoolFilterWidth] = useState<number>(2);
  const [poolVerticalStride, setPoolVerticalStride] = useState<number>(2);
  const [poolHorizontalStride, setPoolHorizontalStride] = useState<number>(2);
  const [poolColormap, setPoolColormap] = useState<ColormapMode>('deeplizard');
  const [poolCursorPos, setPoolCursorPos] = useState<{ r: number; c: number }>({ r: 0, c: 0 });
  const [isPoolPlaying, setIsPoolPlaying] = useState<boolean>(false);
  const [poolSpeed, setPoolSpeed] = useState<number>(12);

  const poolTimerRef = useRef<number | null>(null);
  const poolLastStepTimeRef = useRef<number>(0);

  // Active Kernel Matrix for Conv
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

  // Compute Max Pooling Output
  const poolingOutput: MaxPoolingOutput = useMemo(() => {
    return computeMaxPooling(selectedSample.grid, {
      filterHeight: poolFilterHeight,
      filterWidth: poolFilterWidth,
      verticalStride: poolVerticalStride,
      horizontalStride: poolHorizontalStride,
    });
  }, [selectedSample.grid, poolFilterHeight, poolFilterWidth, poolVerticalStride, poolHorizontalStride]);

  // Bounds Check Cursor for Conv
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

  // Bounds Check Cursor for Pooling
  useEffect(() => {
    setPoolCursorPos((prev) => {
      const maxR = Math.max(0, poolingOutput.outHeight - 1);
      const maxC = Math.max(0, poolingOutput.outWidth - 1);
      return {
        r: Math.min(prev.r, maxR),
        c: Math.min(prev.c, maxC),
      };
    });
  }, [poolingOutput.outHeight, poolingOutput.outWidth]);

  // Step Calculation Details for Conv
  const convStepResult: ConvolveStepResult | null = useMemo(() => {
    if (convOutput.outHeight === 0 || convOutput.outWidth === 0) return null;
    const safeR = Math.max(0, Math.min(convOutput.outHeight - 1, cursorPos.r));
    const safeC = Math.max(0, Math.min(convOutput.outWidth - 1, cursorPos.c));
    return computeStepDetails(convOutput, safeR, safeC);
  }, [convOutput, cursorPos]);

  // Step Calculation Details for Pooling
  const poolStepResult: MaxPoolingStepResult | null = useMemo(() => {
    if (poolingOutput.outHeight === 0 || poolingOutput.outWidth === 0) return null;
    const safeR = Math.max(0, Math.min(poolingOutput.outHeight - 1, poolCursorPos.r));
    const safeC = Math.max(0, Math.min(poolingOutput.outWidth - 1, poolCursorPos.c));
    return computeMaxPoolingStepDetails(poolingOutput, selectedSample.grid, safeR, safeC);
  }, [poolingOutput, selectedSample.grid, poolCursorPos]);

  // Step Navigation Handlers for Conv
  const handleConvStepNext = useCallback(() => {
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

  const handleConvStepPrev = useCallback(() => {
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

  const handleConvReset = useCallback(() => {
    setIsPlaying(false);
    setCursorPos({ r: 0, c: 0 });
  }, []);

  // Step Navigation Handlers for Pooling
  const handlePoolStepNext = useCallback(() => {
    setPoolCursorPos((prev) => {
      let nextC = prev.c + 1;
      let nextR = prev.r;
      if (nextC >= poolingOutput.outWidth) {
        nextC = 0;
        nextR += 1;
      }
      if (nextR >= poolingOutput.outHeight) {
        nextR = 0;
        nextC = 0;
      }
      return { r: nextR, c: nextC };
    });
  }, [poolingOutput.outWidth, poolingOutput.outHeight]);

  const handlePoolStepPrev = useCallback(() => {
    setPoolCursorPos((prev) => {
      let nextC = prev.c - 1;
      let nextR = prev.r;
      if (nextC < 0) {
        nextC = poolingOutput.outWidth - 1;
        nextR -= 1;
      }
      if (nextR < 0) {
        nextR = poolingOutput.outHeight - 1;
        nextC = poolingOutput.outWidth - 1;
      }
      return { r: Math.max(0, nextR), c: Math.max(0, nextC) };
    });
  }, [poolingOutput.outWidth, poolingOutput.outHeight]);

  const handlePoolReset = useCallback(() => {
    setIsPoolPlaying(false);
    setPoolCursorPos({ r: 0, c: 0 });
  }, []);

  // Animation Loop for Conv Auto-Play
  useEffect(() => {
    if (!isPlaying || activeTab !== 'conv') {
      if (convTimerRef.current) cancelAnimationFrame(convTimerRef.current);
      return;
    }

    const loop = (timestamp: number) => {
      const interval = 1000 / speed;
      if (timestamp - convLastStepTimeRef.current >= interval) {
        handleConvStepNext();
        convLastStepTimeRef.current = timestamp;
      }
      convTimerRef.current = requestAnimationFrame(loop);
    };

    convTimerRef.current = requestAnimationFrame(loop);
    return () => {
      if (convTimerRef.current) cancelAnimationFrame(convTimerRef.current);
    };
  }, [isPlaying, speed, activeTab, handleConvStepNext]);

  // Animation Loop for Pooling Auto-Play
  useEffect(() => {
    if (!isPoolPlaying || activeTab !== 'maxpool') {
      if (poolTimerRef.current) cancelAnimationFrame(poolTimerRef.current);
      return;
    }

    const loop = (timestamp: number) => {
      const interval = 1000 / poolSpeed;
      if (timestamp - poolLastStepTimeRef.current >= interval) {
        handlePoolStepNext();
        poolLastStepTimeRef.current = timestamp;
      }
      poolTimerRef.current = requestAnimationFrame(loop);
    };

    poolTimerRef.current = requestAnimationFrame(loop);
    return () => {
      if (poolTimerRef.current) cancelAnimationFrame(poolTimerRef.current);
    };
  }, [isPoolPlaying, poolSpeed, activeTab, handlePoolStepNext]);

  // Keyboard Shortcuts (Aware of Active Tab)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if (e.code === 'Space') {
        e.preventDefault();
        if (activeTab === 'conv') {
          setIsPlaying((prev) => !prev);
        } else {
          setIsPoolPlaying((prev) => !prev);
        }
      } else if (e.code === 'ArrowRight' || e.code === 'ArrowDown') {
        e.preventDefault();
        if (activeTab === 'conv') handleConvStepNext();
        else handlePoolStepNext();
      } else if (e.code === 'ArrowLeft' || e.code === 'ArrowUp') {
        e.preventDefault();
        if (activeTab === 'conv') handleConvStepPrev();
        else handlePoolStepPrev();
      } else if (e.code === 'KeyR') {
        e.preventDefault();
        if (activeTab === 'conv') handleConvReset();
        else handlePoolReset();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    activeTab,
    handleConvStepNext,
    handleConvStepPrev,
    handleConvReset,
    handlePoolStepNext,
    handlePoolStepPrev,
    handlePoolReset,
  ]);

  // Fullscreen Mode Toggle
  const handleToggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen?.().catch(() => { });
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => { });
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
    setPoolCursorPos({ r: 0, c: 0 });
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
    setPoolCursorPos({ r: 0, c: 0 });
  };

  return (
    <div
      ref={containerRef}
      className={`w-full space-y-6 ${isFullscreen ? 'bg-white p-6 overflow-y-auto min-h-screen' : ''
        }`}
    >
      {/* ========================================================= */}
      {/* 0. OPERATION MODE TAB BAR SWITCHER                        */}
      {/* ========================================================= */}
      <div className="flex items-center justify-center border-b border-[#ebebeb] pb-4 px-1">
        {/* Modern Segmented Tabs */}
        <div className="inline-flex w-full sm:w-auto rounded-xl bg-[#f5f5f5] p-1 border border-[#ebebeb] shadow-inner">
          <button
            type="button"
            onClick={() => handleTabChange('conv')}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 sm:gap-2 rounded-lg px-2.5 py-2 sm:px-4 sm:py-2 text-[11px] sm:text-xs font-semibold transition-all ${activeTab === 'conv'
                ? 'bg-white text-[#171717] shadow-sm'
                : 'text-[#666666] hover:text-[#171717]'
              }`}
          >
            <span className="flex h-2 w-2 rounded-full bg-[#0070f3] shrink-0"></span>
            <span className="whitespace-nowrap">Convolution</span>
            <span className="hidden min-[420px]:inline-block rounded-full bg-[#ebebeb] px-1.5 py-0.2 text-[10px] font-mono text-[#666666]">
              3×3
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('maxpool')}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 sm:gap-2 rounded-lg px-2.5 py-2 sm:px-4 sm:py-2 text-[11px] sm:text-xs font-semibold transition-all ${activeTab === 'maxpool'
                ? 'bg-white text-[#171717] shadow-sm'
                : 'text-[#666666] hover:text-[#171717]'
              }`}
          >
            <span className="flex h-2 w-2 rounded-full bg-[#f5a623] shrink-0"></span>
            <span className="whitespace-nowrap">Max Pooling</span>
            <span className="hidden min-[420px]:inline-block rounded-full bg-[#f5a623]/20 px-1.5 py-0.2 text-[10px] font-mono text-[#b45309] font-bold">
              Downsample
            </span>
          </button>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 1. CONVOLUTION OPERATION SUBVIEW                          */}
      {/* ========================================================= */}
      {activeTab === 'conv' && (
        <div className="space-y-6 animate-fadeIn">
          {/* Controls & Frobenius Math Cards */}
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
                onStepPrev={handleConvStepPrev}
                onStepNext={handleConvStepNext}
                onReset={handleConvReset}
                speed={speed}
                onChangeSpeed={setSpeed}
                onOpenDrawModal={() => setShowDrawModal(true)}
              />
            </div>

            <div className="lg:col-span-2 flex flex-col">
              <CnnMatrixOperation
                stepResult={convStepResult}
                activeFilterName={selectedFilter.name}
              />
            </div>
          </section>

          {/* Dual Heatmap Canvases */}
          <CnnGrids
            inputImage={selectedSample.grid}
            convOutput={convOutput}
            stepResult={convStepResult}
            colormap={colormap}
            onSelectOutputCell={(r, c) => setCursorPos({ r, c })}
          />
        </div>
      )}

      {/* ========================================================= */}
      {/* 2. MAX POOLING OPERATION SUBVIEW                          */}
      {/* ========================================================= */}
      {activeTab === 'maxpool' && (
        <div className="space-y-6 animate-fadeIn">
          {/* Controls & Max Extraction Cards */}
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 w-full items-stretch">
            <div className="lg:col-span-1 flex flex-col">
              <CnnMaxPoolingControls
                datasetKey={datasetKey}
                onChangeDataset={handleChangeDataset}
                selectedSample={selectedSample}
                onSelectSample={(s) => {
                  setSelectedSample(s);
                  setPoolCursorPos({ r: 0, c: 0 });
                }}
                filterHeight={poolFilterHeight}
                onChangeFilterHeight={setPoolFilterHeight}
                filterWidth={poolFilterWidth}
                onChangeFilterWidth={setPoolFilterWidth}
                verticalStride={poolVerticalStride}
                onChangeVerticalStride={setPoolVerticalStride}
                horizontalStride={poolHorizontalStride}
                onChangeHorizontalStride={setPoolHorizontalStride}
                colormap={poolColormap}
                onChangeColormap={setPoolColormap}
                isPlaying={isPoolPlaying}
                onTogglePlay={() => setIsPoolPlaying((p) => !p)}
                onStepPrev={handlePoolStepPrev}
                onStepNext={handlePoolStepNext}
                onReset={handlePoolReset}
                speed={poolSpeed}
                onChangeSpeed={setPoolSpeed}
                onOpenDrawModal={() => setShowDrawModal(true)}
              />
            </div>

            <div className="lg:col-span-2 flex flex-col">
              <CnnMaxPoolingOperation
                stepResult={poolStepResult}
                filterHeight={poolFilterHeight}
                filterWidth={poolFilterWidth}
              />
            </div>
          </section>

          {/* Dual Heatmap Canvases with Max Winner Highlight */}
          <CnnMaxPoolingGrids
            inputImage={selectedSample.grid}
            poolingOutput={poolingOutput}
            stepResult={poolStepResult}
            colormap={poolColormap}
            onSelectOutputCell={(r, c) => setPoolCursorPos({ r, c })}
          />
        </div>
      )}

      {/* 3. CUSTOM DRAWING / UPLOAD MODAL */}
      {showDrawModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <CnnDrawCanvas
            onApplyDrawing={handleApplyDrawing}
            onCancel={() => setShowDrawModal(false)}
          />
        </div>
      )}

      {/* 4. EDUCATIONAL GUIDE & TECHNICAL THEORY */}
      <CnnEducationalGuide />
    </div>
  );
};
