import React, { useState } from 'react';
import { ConvolveStepResult } from '../../lib/cnn/cnnEngine';

interface CnnMatrixOperationProps {
  stepResult: ConvolveStepResult | null;
  activeFilterName: string;
}

export const CnnMatrixOperation: React.FC<CnnMatrixOperationProps> = ({
  stepResult,
  activeFilterName,
}) => {
  const [hoveredCell, setHoveredCell] = useState<{ r: number; c: number } | null>(null);

  if (!stepResult) {
    return (
      <div className="flex items-center justify-center p-6 text-sm text-[#888888] font-mono">
        Hover over the output grid or click Step to inspect convolution arithmetic.
      </div>
    );
  }

  const { window, kernel, products, sum, bias, preActivation, activatedValue } = stepResult;
  const kH = kernel.length;
  const kW = kernel[0].length;

  const isPositive = activatedValue > 0;
  const isNegative = activatedValue < 0;

  return (
    <div className="w-full h-full space-y-4 rounded-xl border border-[#ebebeb] bg-white p-4 sm:p-5 shadow-xs transition-all flex flex-col justify-between">
      {/* Operation Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ebebeb] pb-3">
        <div className="flex items-center gap-2">
          <span className="flex h-2.5 w-2.5 rounded-full bg-[#0070f3] animate-pulse"></span>
          <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#171717]">
            Frobenius Inner Product Computation
          </span>
          <span className="rounded-full bg-[#f5f5f5] px-2 py-0.5 text-[11px] font-mono text-[#666666] border border-[#ebebeb]">
            {activeFilterName}
          </span>
        </div>
        <div className="flex items-center gap-2 font-mono text-xs text-[#666666]">
          <span>Output Pixel ({stepResult.outRow}, {stepResult.outCol})</span>
          <span
            className={`rounded-md px-2 py-0.5 font-bold ${
              isPositive
                ? 'bg-[#ff3344]/10 text-[#ff3344] border border-[#ff3344]/20'
                : isNegative
                ? 'bg-[#0070f3]/10 text-[#0070f3] border border-[#0070f3]/20'
                : 'bg-[#888888]/10 text-[#888888] border border-[#888888]/20'
            }`}
          >
            = {activatedValue.toFixed(2)}
          </span>
        </div>
      </div>

      {/* Interactive Matrix Formula: Window ⊛ Filter = Sum */}
      <div className="flex items-center justify-start sm:justify-center gap-2 sm:gap-6 py-2 overflow-x-auto max-w-full pb-2 scrollbar-thin">
        {/* 1. Input Window Grid */}
        <div className="flex flex-col items-center gap-1.5 shrink-0">
          <span className="text-[11px] font-mono font-medium text-[#666666]">
            Input Window (3×3)
          </span>
          <div
            className="grid gap-1 rounded-lg border border-[#ebebeb] bg-[#fafafa] p-1.5 shadow-inner"
            style={{ gridTemplateColumns: `repeat(${kW}, minmax(0, 1fr))` }}
          >
            {window.map((row, r) =>
              row.map((val, c) => {
                const isHovered = hoveredCell?.r === r && hoveredCell?.c === c;
                return (
                  <div
                    key={`win-${r}-${c}`}
                    onMouseEnter={() => setHoveredCell({ r, c })}
                    onMouseLeave={() => setHoveredCell(null)}
                    className={`flex h-8 w-8 min-[400px]:h-9 min-[400px]:w-9 sm:h-10 sm:w-12 items-center justify-center rounded border font-mono text-[11px] sm:text-xs transition-all cursor-pointer ${
                      isHovered
                        ? 'border-[#0070f3] bg-[#0070f3]/15 font-bold text-[#0070f3] shadow-xs scale-105'
                        : 'border-[#ebebeb] bg-white text-[#171717] hover:border-[#a1a1a1]'
                    }`}
                  >
                    {Math.round(val)}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* 2. Frobenius Operator */}
        <div className="flex flex-col items-center justify-center shrink-0 px-1">
          <span className="text-lg sm:text-2xl font-mono font-bold text-[#888888]">⊛</span>
          <span className="text-[9px] sm:text-[10px] font-mono text-[#888888]">element-wise</span>
        </div>

        {/* 3. Filter Kernel Matrix */}
        <div className="flex flex-col items-center gap-1.5 shrink-0">
          <span className="text-[11px] font-mono font-medium text-[#666666]">
            Filter Kernel (3×3)
          </span>
          <div
            className="grid gap-1 rounded-lg border border-[#ebebeb] bg-[#fafafa] p-1.5 shadow-inner"
            style={{ gridTemplateColumns: `repeat(${kW}, minmax(0, 1fr))` }}
          >
            {kernel.map((row, r) =>
              row.map((weight, c) => {
                const isHovered = hoveredCell?.r === r && hoveredCell?.c === c;
                return (
                  <div
                    key={`ker-${r}-${c}`}
                    onMouseEnter={() => setHoveredCell({ r, c })}
                    onMouseLeave={() => setHoveredCell(null)}
                    className={`flex h-8 w-8 min-[400px]:h-9 min-[400px]:w-9 sm:h-10 sm:w-12 items-center justify-center rounded border font-mono text-[11px] sm:text-xs transition-all cursor-pointer ${
                      isHovered
                        ? 'border-[#ff0080] bg-[#ff0080]/15 font-bold text-[#ff0080] shadow-xs scale-105'
                        : weight > 0
                        ? 'border-[#ebebeb] bg-white text-[#ff3344] font-semibold'
                        : weight < 0
                        ? 'border-[#ebebeb] bg-white text-[#0070f3] font-semibold'
                        : 'border-[#ebebeb] bg-white text-[#888888]'
                    }`}
                  >
                    {Number.isInteger(weight) ? weight : weight.toFixed(2)}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* 4. Equals Operator */}
        <div className="flex flex-col items-center justify-center shrink-0 px-1">
          <span className="text-lg sm:text-2xl font-mono font-bold text-[#888888]">=</span>
          <span className="text-[9px] sm:text-[10px] font-mono text-[#888888]">sum of products</span>
        </div>

        {/* 5. Result Value Box */}
        <div className="flex flex-col items-center gap-1.5 shrink-0">
          <span className="text-[11px] font-mono font-medium text-[#666666]">
            Activation Result
          </span>
          <div
            className={`flex h-[110px] sm:h-[130px] w-20 sm:w-28 flex-col items-center justify-center rounded-xl border p-2 sm:p-3 font-mono shadow-sm transition-all ${
              isPositive
                ? 'border-[#ff3344]/30 bg-gradient-to-b from-[#ff3344]/10 to-white text-[#ff3344]'
                : isNegative
                ? 'border-[#0070f3]/30 bg-gradient-to-b from-[#0070f3]/10 to-white text-[#0070f3]'
                : 'border-[#ebebeb] bg-[#fafafa] text-[#171717]'
            }`}
          >
            <span className="text-base sm:text-xl font-extrabold tracking-tight">
              {activatedValue.toFixed(1)}
            </span>
            <span className="text-[9px] sm:text-[10px] font-mono text-[#888888] mt-1 text-center">
              {isPositive ? 'Positive' : isNegative ? 'Negative' : 'Zero'}
            </span>
            {bias !== 0 && (
              <span className="text-[9px] sm:text-[10px] font-mono text-[#888888]">
                b: {bias > 0 ? `+${bias}` : bias}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Expanded Calculation Breakdown */}
      <div className="rounded-lg border border-[#ebebeb] bg-[#fafafa] p-3 sm:p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[#666666]">
            Step-by-Step Frobenius Summation Expansion
          </span>
          <span className="text-[10px] font-mono text-[#888888]">
            Hover terms to cross-highlight
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-1 font-mono text-xs sm:text-[13px] leading-relaxed text-[#4d4d4d] break-all">
          {products.map((row, r) =>
            row.map((prod, c) => {
              const val = window[r][c];
              const w = kernel[r][c];
              const isHovered = hoveredCell?.r === r && hoveredCell?.c === c;
              const isLast = r === kH - 1 && c === kW - 1;

              return (
                <React.Fragment key={`exp-${r}-${c}`}>
                  <span
                    onMouseEnter={() => setHoveredCell({ r, c })}
                    onMouseLeave={() => setHoveredCell(null)}
                    className={`inline-block rounded px-1.5 py-0.5 cursor-pointer transition-all ${
                      isHovered
                        ? 'bg-[#0070f3] text-white font-bold shadow-xs scale-105'
                        : 'bg-white border border-[#ebebeb] text-[#171717] hover:border-[#0070f3]'
                    }`}
                  >
                    ({Math.round(val)} × {Number.isInteger(w) ? w : w.toFixed(2)})
                  </span>
                  {!isLast && <span className="text-[#888888] font-bold">+</span>}
                </React.Fragment>
              );
            })
          )}
          {bias !== 0 && (
            <>
              <span className="text-[#888888] font-bold">+</span>
              <span className="bg-white border border-[#ebebeb] text-[#171717] rounded px-1.5 py-0.5">
                bias({bias})
              </span>
            </>
          )}
          <span className="text-[#171717] font-bold mx-1">=</span>
          <span className="rounded bg-[#171717] px-2 py-0.5 font-bold text-white shadow-xs">
            {preActivation.toFixed(1)}
          </span>
        </div>
      </div>
    </div>
  );
};
