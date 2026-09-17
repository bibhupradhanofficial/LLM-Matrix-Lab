import React, { useState } from 'react';
import { MaxPoolingStepResult } from '../../lib/cnn/cnnEngine';

interface CnnMaxPoolingOperationProps {
  stepResult: MaxPoolingStepResult | null;
  filterHeight: number;
  filterWidth: number;
}

export const CnnMaxPoolingOperation: React.FC<CnnMaxPoolingOperationProps> = ({
  stepResult,
  filterHeight,
  filterWidth,
}) => {
  const [hoveredCell, setHoveredCell] = useState<{ r: number; c: number } | null>(null);

  if (!stepResult) {
    return (
      <div className="flex items-center justify-center p-6 text-sm text-[#888888] font-mono">
        Hover over the output grid or click Step to inspect max pooling arithmetic.
      </div>
    );
  }

  const { window, maxVal, maxIndexInWindow, outRow, outCol, maxGlobalCoord } = stepResult;
  const isPositive = maxVal > 0;

  return (
    <div className="w-full h-full space-y-4 rounded-xl border border-[#ebebeb] bg-white p-4 sm:p-5 shadow-xs transition-all flex flex-col justify-between">
      {/* Operation Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ebebeb] pb-3">
        <div className="flex items-center gap-2">
          <span className="flex h-2.5 w-2.5 rounded-full bg-[#f5a623] animate-pulse"></span>
          <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#171717]">
            Max Pooling Operation (Spatial Downsampling)
          </span>
          <span className="rounded-full bg-[#f5f5f5] px-2 py-0.5 text-[11px] font-mono text-[#666666] border border-[#ebebeb]">
            {filterHeight}×{filterWidth} Pool
          </span>
        </div>
        <div className="flex items-center gap-2 font-mono text-xs text-[#666666]">
          <span>Output Pixel ({outRow}, {outCol})</span>
          <span className="rounded-md px-2 py-0.5 font-bold bg-[#f5a623]/10 text-[#d97706] border border-[#f5a623]/20">
            = {Math.round(maxVal)}
          </span>
        </div>
      </div>

      {/* Interactive Matrix Formula: max(Window) = Max Output */}
      <div className="flex items-center justify-start sm:justify-center gap-3 sm:gap-8 py-2 overflow-x-auto max-w-full pb-2 scrollbar-thin">
        {/* 1. Input Window Grid with Highlighted Max Pixel */}
        <div className="flex flex-col items-center gap-1.5 shrink-0">
          <span className="text-[11px] font-mono font-medium text-[#666666]">
            Input Window ({filterHeight}×{filterWidth})
          </span>
          <div
            className="grid gap-1.5 rounded-lg border border-[#ebebeb] bg-[#fafafa] p-1.5 sm:p-2 shadow-inner"
            style={{ gridTemplateColumns: `repeat(${filterWidth}, minmax(0, 1fr))` }}
          >
            {window.map((row, r) =>
              row.map((val, c) => {
                const isMax = maxIndexInWindow.r === r && maxIndexInWindow.c === c;
                const isHovered = hoveredCell?.r === r && hoveredCell?.c === c;

                return (
                  <div
                    key={`pool-win-${r}-${c}`}
                    onMouseEnter={() => setHoveredCell({ r, c })}
                    onMouseLeave={() => setHoveredCell(null)}
                    className={`relative flex h-8 w-8 min-[400px]:h-9 min-[400px]:w-11 sm:h-11 sm:w-14 items-center justify-center rounded-lg border font-mono text-[11px] sm:text-xs transition-all cursor-pointer ${
                      isMax
                        ? 'border-[#f5a623] bg-[#f5a623]/20 font-bold text-[#b45309] shadow-sm scale-105 ring-2 ring-[#f5a623]/40'
                        : isHovered
                        ? 'border-[#0070f3] bg-[#0070f3]/15 font-bold text-[#0070f3] shadow-xs'
                        : 'border-[#ebebeb] bg-white text-[#171717] hover:border-[#a1a1a1]'
                    }`}
                  >
                    {Math.round(val)}
                    {isMax && (
                      <span className="absolute -top-1.5 -right-1.5 flex h-3.5 w-3.5 sm:h-4 sm:w-4 items-center justify-center rounded-full bg-[#f5a623] text-[8px] sm:text-[9px] font-extrabold text-white shadow-xs">
                        ★
                      </span>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* 2. Mathematical Operator Arrow */}
        <div className="flex flex-col items-center justify-center text-center shrink-0 px-1">
          <span className="text-xs sm:text-sm font-mono font-bold uppercase tracking-wider text-[#f5a623] bg-[#f5a623]/10 px-2 py-1 rounded-md border border-[#f5a623]/20">
            max( · )
          </span>
          <span className="text-[9px] sm:text-[10px] font-mono text-[#888888] mt-1">extract peak</span>
        </div>

        {/* 3. Output Scalar Result Box */}
        <div className="flex flex-col items-center gap-1.5 shrink-0">
          <span className="text-[11px] font-mono font-medium text-[#666666]">
            Pooled Output
          </span>
          <div className="flex h-[95px] sm:h-[110px] w-24 sm:w-32 flex-col items-center justify-center rounded-xl border border-[#f5a623]/30 bg-gradient-to-b from-[#f5a623]/15 to-white p-2 sm:p-3 font-mono shadow-sm transition-all text-[#b45309]">
            <span className="text-xl sm:text-3xl font-extrabold tracking-tight">
              {Math.round(maxVal)}
            </span>
            <span className="text-[9px] sm:text-[10px] font-mono text-[#888888] mt-0.5 text-center">
              ({maxGlobalCoord.row}, {maxGlobalCoord.col})
            </span>
            <span className="text-[9px] sm:text-[10px] font-semibold text-[#f5a623] mt-0.5">
              Winner Pixel
            </span>
          </div>
        </div>
      </div>

      {/* Expanded Max Formula Breakdown */}
      <div className="rounded-lg border border-[#ebebeb] bg-[#fafafa] p-3 sm:p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[#666666]">
            Step-by-Step Window Max Evaluation
          </span>
          <span className="text-[10px] font-mono text-[#888888]">
            Highlighting highest activation in receptive field
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs sm:text-[13px] leading-relaxed text-[#4d4d4d] break-all">
          <span className="font-bold text-[#171717]">max (</span>
          {window.map((row, r) =>
            row.map((val, c) => {
              const isMax = maxIndexInWindow.r === r && maxIndexInWindow.c === c;
              const isHovered = hoveredCell?.r === r && hoveredCell?.c === c;
              const isLast = r === filterHeight - 1 && c === filterWidth - 1;

              return (
                <React.Fragment key={`pool-exp-${r}-${c}`}>
                  <span
                    onMouseEnter={() => setHoveredCell({ r, c })}
                    onMouseLeave={() => setHoveredCell(null)}
                    className={`inline-block rounded px-2 py-0.5 cursor-pointer transition-all ${
                      isMax
                        ? 'bg-[#f5a623] text-white font-extrabold shadow-xs scale-105'
                        : isHovered
                        ? 'bg-[#0070f3] text-white font-bold'
                        : 'bg-white border border-[#ebebeb] text-[#171717] hover:border-[#f5a623]'
                    }`}
                  >
                    {Math.round(val)}
                  </span>
                  {!isLast && <span className="text-[#888888]">,</span>}
                </React.Fragment>
              );
            })
          )}
          <span className="font-bold text-[#171717]">) =</span>
          <span className="rounded bg-[#f5a623] px-2.5 py-0.5 font-extrabold text-white shadow-xs">
            {Math.round(maxVal)}
          </span>
        </div>
      </div>
    </div>
  );
};
