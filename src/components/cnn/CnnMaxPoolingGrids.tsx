import React, { useRef, useEffect } from 'react';
import {
  MaxPoolingOutput,
  MaxPoolingStepResult,
  getPixelColor,
  ColormapMode,
} from '../../lib/cnn/cnnEngine';

interface CnnMaxPoolingGridsProps {
  inputImage: number[][];
  poolingOutput: MaxPoolingOutput;
  stepResult: MaxPoolingStepResult | null;
  colormap: ColormapMode;
  onSelectOutputCell: (row: number, col: number) => void;
}

export const CnnMaxPoolingGrids: React.FC<CnnMaxPoolingGridsProps> = ({
  inputImage,
  poolingOutput,
  stepResult,
  colormap,
  onSelectOutputCell,
}) => {
  const inputCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const outputCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const inH = inputImage.length;
  const inW = inputImage[0]?.length ?? 0;
  const { featureMap, outHeight, outWidth, minVal, maxVal, config } = poolingOutput;
  const { filterHeight, filterWidth, verticalStride, horizontalStride } = config;

  const activeOutRow = stepResult?.outRow ?? 0;
  const activeOutCol = stepResult?.outCol ?? 0;

  const rfTop = activeOutRow * verticalStride;
  const rfLeft = activeOutCol * horizontalStride;
  const maxCoord = stepResult?.maxGlobalCoord;

  // Render Input Canvas
  useEffect(() => {
    const canvas = inputCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cellW = canvas.width / inW;
    const cellH = canvas.height / inH;

    // Draw input image pixels with light background (inverted grayscale)
    for (let r = 0; r < inH; r++) {
      for (let c = 0; c < inW; c++) {
        const val = inputImage[r][c];
        const lightVal = 255 - val;
        ctx.fillStyle = `rgb(${lightVal}, ${lightVal}, ${lightVal})`;
        ctx.fillRect(c * cellW, r * cellH, cellW, cellH);
      }
    }

    // Grid lines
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

    // Highlight Receptive Pooling Window
    const boxX = rfLeft * cellW;
    const boxY = rfTop * cellH;
    const boxW = filterWidth * cellW;
    const boxH = filterHeight * cellH;

    // Glowing window overlay
    ctx.fillStyle = 'rgba(245, 166, 35, 0.25)';
    ctx.fillRect(boxX, boxY, boxW, boxH);

    ctx.strokeStyle = '#f5a623';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(boxX, boxY, boxW, boxH);

    // Accent inner border
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 1;
    ctx.strokeRect(boxX + 1, boxY + 1, boxW - 2, boxH - 2);

    // Highlight Winning Max Pixel inside input window
    if (maxCoord && maxCoord.row >= 0 && maxCoord.col >= 0) {
      const maxPixelX = maxCoord.col * cellW;
      const maxPixelY = maxCoord.row * cellH;

      ctx.fillStyle = 'rgba(255, 0, 128, 0.45)';
      ctx.fillRect(maxPixelX, maxPixelY, cellW, cellH);

      ctx.strokeStyle = '#ff0080';
      ctx.lineWidth = 2;
      ctx.strokeRect(maxPixelX, maxPixelY, cellW, cellH);

      // Center glowing point
      ctx.beginPath();
      ctx.arc(maxPixelX + cellW / 2, maxPixelY + cellH / 2, Math.max(2, cellW / 3), 0, 2 * Math.PI);
      ctx.fillStyle = '#ff0080';
      ctx.fill();
    }
  }, [inputImage, inH, inW, rfTop, rfLeft, filterWidth, filterHeight, maxCoord]);

  // Render Output Downsampled Feature Map Canvas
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

    ctx.fillStyle = 'rgba(245, 166, 35, 0.4)';
    ctx.fillRect(curX, curY, cellW, cellH);

    ctx.strokeStyle = '#f5a623';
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

  // Handle Input Mouse Click to snap closest pooling window
  const handleInputClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = inputCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const inC = (x / rect.width) * inW;
    const inR = (y / rect.height) * inH;

    const targetOutCol = Math.max(0, Math.min(outWidth - 1, Math.round((inC - filterWidth / 2) / horizontalStride)));
    const targetOutRow = Math.max(0, Math.min(outHeight - 1, Math.round((inR - filterHeight / 2) / verticalStride)));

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

    const targetOutCol = Math.max(0, Math.min(outWidth - 1, Math.round((inC - filterWidth / 2) / horizontalStride)));
    const targetOutRow = Math.max(0, Math.min(outHeight - 1, Math.round((inR - filterHeight / 2) / verticalStride)));

    onSelectOutputCell(targetOutRow, targetOutCol);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 w-full">
      {/* 1. INPUT IMAGE PANEL */}
      <div className="rounded-xl border border-[#ebebeb] bg-white p-3.5 sm:p-5 shadow-xs flex flex-col items-center">
        <div className="w-full flex flex-wrap items-center justify-between gap-1 border-b border-[#ebebeb] pb-3 mb-4">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-[#171717]"></span>
            <h3 className="text-sm font-semibold text-[#171717]">Input Feature Matrix</h3>
            <span className="rounded-full bg-[#f5f5f5] px-2 py-0.5 text-[11px] font-mono text-[#666666] border border-[#ebebeb]">
              {inW}×{inH} px
            </span>
          </div>
          <div className="text-xs font-mono text-[#888888]">
            Window: [{rfTop}:{rfTop + filterHeight}, {rfLeft}:{rfLeft + filterWidth}]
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
            title="Tap or click anywhere to jump the pooling window here"
          />
          <div className="absolute bottom-3 left-3 right-3 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity bg-black/75 backdrop-blur-xs text-white text-[11px] font-mono py-1 px-2 rounded text-center">
            Window: {filterWidth}×{filterHeight} | Strides: V={verticalStride}, H={horizontalStride}
          </div>
        </div>

        <div className="w-full mt-3 flex items-center justify-between text-[11px] font-mono text-[#666666]">
          <span className="flex items-center gap-1.5">
            <span className="inline-block w-2.5 h-2.5 rounded-xs bg-[#f5a623]"></span> Pool Window
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#ff0080]"></span> Max Winner Pixel
          </span>
        </div>
      </div>

      {/* 2. OUTPUT DOWNSAMPLED FEATURE MAP PANEL */}
      <div className="rounded-xl border border-[#ebebeb] bg-white p-3.5 sm:p-5 shadow-xs flex flex-col items-center">
        <div className="w-full flex flex-wrap items-center justify-between gap-1 border-b border-[#ebebeb] pb-3 mb-4">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-[#f5a623]"></span>
            <h3 className="text-sm font-semibold text-[#171717]">Max Pooled Output</h3>
            <span className="rounded-full bg-[#f5f5f5] px-2 py-0.5 text-[11px] font-mono text-[#666666] border border-[#ebebeb]">
              {outWidth}×{outHeight} px ({((outWidth * outHeight) / (inW * inH) * 100).toFixed(0)}% area)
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
            title="Hover or drag over any pixel to trace back to its input window"
          />
          <div className="absolute bottom-3 left-3 right-3 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity bg-black/75 backdrop-blur-xs text-white text-[11px] font-mono py-1 px-2 rounded text-center">
            Hover or drag over any pixel to inspect max extraction
          </div>
        </div>

        {/* Output Colormap Legend */}
        <div className="w-full mt-3 flex items-center justify-between text-[11px] font-mono text-[#666666]">
          <span>💡 Hover to trace window</span>
          <span className="font-semibold text-[#171717]">
            Max Value: {Math.round(stepResult?.maxVal ?? 0)}
          </span>
        </div>
      </div>
    </div>
  );
};
