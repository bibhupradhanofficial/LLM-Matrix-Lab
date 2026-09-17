import React, { useRef, useEffect } from 'react';
import { ConvolutionOutput, getPixelColor, ColormapMode, ConvolveStepResult } from '../../lib/cnn/cnnEngine';

interface CnnGridsProps {
  inputImage: number[][];
  convOutput: ConvolutionOutput;
  stepResult: ConvolveStepResult | null;
  colormap: ColormapMode;
  onSelectOutputCell: (row: number, col: number) => void;
  onHoverInputCell?: (row: number, col: number) => void;
}

export const CnnGrids: React.FC<CnnGridsProps> = ({
  inputImage,
  convOutput,
  stepResult,
  colormap,
  onSelectOutputCell,
}) => {
  const inputCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const outputCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const inH = inputImage.length;
  const inW = inputImage[0].length;
  const { featureMap, outHeight, outWidth, minVal, maxVal, kernel, stride, padding, padTop, padLeft } = convOutput;
  const kH = kernel.length;
  const kW = kernel[0].length;

  const activeOutRow = stepResult?.outRow ?? 0;
  const activeOutCol = stepResult?.outCol ?? 0;

  // Active receptive field box in input coordinates
  const rfTop = activeOutRow * stride - padTop;
  const rfLeft = activeOutCol * stride - padLeft;

  // Render Input Canvas
  useEffect(() => {
    const canvas = inputCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cellW = canvas.width / inW;
    const cellH = canvas.height / inH;

    // Draw input image pixels with light background (inverted grayscale: white background, dark stroke)
    for (let r = 0; r < inH; r++) {
      for (let c = 0; c < inW; c++) {
        const val = inputImage[r][c];
        const lightVal = 255 - val;
        ctx.fillStyle = `rgb(${lightVal}, ${lightVal}, ${lightVal})`;
        ctx.fillRect(c * cellW, r * cellH, cellW, cellH);
      }
    }

    // Subtle cell borders for light background
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.06)';
    ctx.lineWidth = 0.5;
    for (let r = 0; r <= inH; r++) {
      ctx.beginPath();
      ctx.moveTo(0, r * cellH);
      ctx.lineTo(canvas.width, r * cellH);
      ctx.stroke();
    }
    for (let c = 0; c <= inW; c++) {
      ctx.beginPath();
      ctx.moveTo(c * cellW, 0);
      ctx.lineTo(c * cellW, canvas.height);
      ctx.stroke();
    }

    // Highlight Receptive Field Window (sliding filter bounding box)
    const boxX = Math.max(0, rfLeft * cellW);
    const boxY = Math.max(0, rfTop * cellH);
    const boxW = Math.min(canvas.width - boxX, kW * cellW);
    const boxH = Math.min(canvas.height - boxY, kH * cellH);

    // Glow effect
    ctx.fillStyle = 'rgba(0, 112, 243, 0.2)';
    ctx.fillRect(boxX, boxY, boxW, boxH);

    ctx.strokeStyle = '#0070f3';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(boxX, boxY, boxW, boxH);

    // Inner crosshair / corner accents
    ctx.strokeStyle = '#0051ba';
    ctx.lineWidth = 1;
    ctx.strokeRect(boxX + 1, boxY + 1, boxW - 2, boxH - 2);
  }, [inputImage, inH, inW, rfTop, rfLeft, kW, kH, stride, padTop, padLeft]);

  // Render Output Feature Map Canvas
  useEffect(() => {
    const canvas = outputCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cellW = canvas.width / outWidth;
    const cellH = canvas.height / outHeight;

    // Draw output activations
    for (let r = 0; r < outHeight; r++) {
      for (let c = 0; c < outWidth; c++) {
        const val = featureMap[r][c];
        ctx.fillStyle = getPixelColor(val, minVal, maxVal, colormap);
        ctx.fillRect(c * cellW, r * cellH, cellW, cellH);
      }
    }

    // Grid lines
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.08)';
    ctx.lineWidth = 0.5;
    for (let r = 0; r <= outHeight; r++) {
      ctx.beginPath();
      ctx.moveTo(0, r * cellH);
      ctx.lineTo(canvas.width, r * cellH);
      ctx.stroke();
    }
    for (let c = 0; c <= outWidth; c++) {
      ctx.beginPath();
      ctx.moveTo(c * cellW, 0);
      ctx.lineTo(c * cellW, canvas.height);
      ctx.stroke();
    }

    // Highlight Active Output Cell
    const curX = activeOutCol * cellW;
    const curY = activeOutRow * cellH;

    ctx.fillStyle = 'rgba(255, 0, 128, 0.35)';
    ctx.fillRect(curX, curY, cellW, cellH);

    ctx.strokeStyle = '#ff0080';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(curX, curY, cellW, cellH);
  }, [featureMap, outHeight, outWidth, minVal, maxVal, colormap, activeOutRow, activeOutCol]);

  // Handle Output Mouse Move / Hover
  const handleOutputMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = outputCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const c = Math.floor((x / rect.width) * outWidth);
    const r = Math.floor((y / rect.height) * outHeight);

    if (r >= 0 && r < outHeight && c >= 0 && c < outWidth) {
      onSelectOutputCell(r, c);
    }
  };

  // Handle Output Touch Event for Mobile
  const handleOutputTouch = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (!e.touches[0]) return;
    const canvas = outputCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.touches[0].clientX - rect.left;
    const y = e.touches[0].clientY - rect.top;

    const c = Math.floor((x / rect.width) * outWidth);
    const r = Math.floor((y / rect.height) * outHeight);

    if (r >= 0 && r < outHeight && c >= 0 && c < outWidth) {
      onSelectOutputCell(r, c);
    }
  };

  // Handle Input Mouse Click to snap closest receptive field
  const handleInputClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = inputCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const inC = (x / rect.width) * inW;
    const inR = (y / rect.height) * inH;

    const targetOutCol = Math.max(0, Math.min(outWidth - 1, Math.round((inC - padLeft - kW / 2) / stride)));
    const targetOutRow = Math.max(0, Math.min(outHeight - 1, Math.round((inR - padTop - kH / 2) / stride)));

    onSelectOutputCell(targetOutRow, targetOutCol);
  };

  // Handle Input Touch Event for Mobile
  const handleInputTouch = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (!e.touches[0]) return;
    const canvas = inputCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.touches[0].clientX - rect.left;
    const y = e.touches[0].clientY - rect.top;

    const inC = (x / rect.width) * inW;
    const inR = (y / rect.height) * inH;

    const targetOutCol = Math.max(0, Math.min(outWidth - 1, Math.round((inC - padLeft - kW / 2) / stride)));
    const targetOutRow = Math.max(0, Math.min(outHeight - 1, Math.round((inR - padTop - kH / 2) / stride)));

    onSelectOutputCell(targetOutRow, targetOutCol);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 w-full">
      {/* 1. INPUT IMAGE PANEL */}
      <div className="rounded-xl border border-[#ebebeb] bg-white p-3.5 sm:p-5 shadow-xs flex flex-col items-center">
        <div className="w-full flex flex-wrap items-center justify-between gap-1 border-b border-[#ebebeb] pb-3 mb-4">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-[#171717]"></span>
            <h3 className="text-sm font-semibold text-[#171717]">Input Image</h3>
            <span className="rounded-full bg-[#f5f5f5] px-2 py-0.5 text-[11px] font-mono text-[#666666] border border-[#ebebeb]">
              {inW}×{inH} px
            </span>
          </div>
          <div className="text-xs font-mono text-[#888888]">
            Receptive Field: [{Math.max(0, rfTop)}:{Math.min(inH, rfTop + kH)}, {Math.max(0, rfLeft)}:{Math.min(inW, rfLeft + kW)}]
          </div>
        </div>

        {/* Input Canvas Container */}
        <div className="relative group p-2 rounded-lg bg-[#fafafa] border border-[#ebebeb] shadow-inner max-w-full">
          <canvas
            ref={inputCanvasRef}
            width={336}
            height={336}
            onClick={handleInputClick}
            onTouchStart={handleInputTouch}
            onTouchMove={handleInputTouch}
            className="rounded border border-[#ebebeb] shadow-sm cursor-pointer max-w-full h-auto aspect-square bg-white touch-manipulation select-none"
            title="Click anywhere to move the sliding window here"
          />
          <div className="absolute bottom-3 left-3 right-3 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity bg-black/75 backdrop-blur-xs text-white text-[11px] font-mono py-1 px-2 rounded text-center">
            Sliding Window: {kW}×{kH} | Stride: {stride} | Padding: {padding}
          </div>
        </div>

        <div className="w-full mt-3 flex items-center justify-between text-[11px] font-mono text-[#666666]">
          <span>💡 Tap input to jump receptive field</span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block w-2.5 h-2.5 rounded-xs bg-[#0070f3]"></span> Sliding Kernel
          </span>
        </div>
      </div>

      {/* 2. OUTPUT FEATURE MAP PANEL */}
      <div className="rounded-xl border border-[#ebebeb] bg-white p-3.5 sm:p-5 shadow-xs flex flex-col items-center">
        <div className="w-full flex flex-wrap items-center justify-between gap-1 border-b border-[#ebebeb] pb-3 mb-4">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-[#ff0080]"></span>
            <h3 className="text-sm font-semibold text-[#171717]">Output Feature Map</h3>
            <span className="rounded-full bg-[#f5f5f5] px-2 py-0.5 text-[11px] font-mono text-[#666666] border border-[#ebebeb]">
              {outWidth}×{outHeight} px
            </span>
          </div>
          <div className="text-xs font-mono text-[#888888]">
            Active: ({activeOutRow}, {activeOutCol})
          </div>
        </div>

        {/* Output Canvas Container */}
        <div className="relative group p-2 rounded-lg bg-[#fafafa] border border-[#ebebeb] shadow-inner max-w-full">
          <canvas
            ref={outputCanvasRef}
            width={336}
            height={336}
            onMouseMove={handleOutputMouseMove}
            onTouchStart={handleOutputTouch}
            onTouchMove={handleOutputTouch}
            className="rounded border border-[#ebebeb] shadow-sm cursor-crosshair max-w-full h-auto aspect-square bg-white touch-manipulation select-none"
            title="Hover or drag over any pixel to inspect convolution math"
          />
          <div className="absolute bottom-3 left-3 right-3 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity bg-black/75 backdrop-blur-xs text-white text-[11px] font-mono py-1 px-2 rounded text-center">
            Hover or drag over any pixel to trace back to its input receptive field
          </div>
        </div>

        {/* Output Colormap Legend */}
        <div className="w-full mt-3 flex items-center justify-between text-[11px] font-mono text-[#666666]">
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1">
              <span className="inline-block w-2.5 h-2.5 rounded-xs bg-[#0070f3]"></span> Negative (Blue)
            </span>
            <span className="flex items-center gap-1">
              <span className="inline-block w-2.5 h-2.5 rounded-xs bg-[#ff3344]"></span> Positive (Red)
            </span>
          </div>
          <span className="font-semibold text-[#171717]">
            Val: {stepResult?.activatedValue.toFixed(1) ?? '0.0'}
          </span>
        </div>
      </div>
    </div>
  );
};
