import React, { useRef, useState, useEffect } from 'react';

interface DigitCanvasProps {
  onDraw: (pixels: number[]) => void;
  prediction?: number[];
}

export const DigitCanvas: React.FC<DigitCanvasProps> = ({ onDraw, prediction }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  useEffect(() => {
    clearCanvas();
  }, []);

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#0f172a'; // Dark slate background
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    extractPixels();
  };

  const extractPixels = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Downsample 160x160 canvas to 4x4 grid (16 pixels)
    const gridSize = 4;
    const cellWidth = canvas.width / gridSize;
    const cellHeight = canvas.height / gridSize;

    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    const result: number[] = [];

    for (let r = 0; r < gridSize; r++) {
      for (let c = 0; c < gridSize; c++) {
        let whiteCount = 0;
        let totalCount = 0;

        const startX = Math.floor(c * cellWidth);
        const startY = Math.floor(r * cellHeight);

        for (let y = startY; y < startY + cellHeight; y += 4) {
          for (let x = startX; x < startX + cellWidth; x += 4) {
            const idx = (y * canvas.width + x) * 4;
            const red = imgData[idx];
            if (red > 100) whiteCount++;
            totalCount++;
          }
        }

        const normVal = totalCount > 0 ? whiteCount / totalCount : 0;
        result.push(normVal > 0.15 ? Math.min(1, normVal * 1.5) : 0);
      }
    }

    onDraw(result);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    draw(e);
  };

  const handlePointerUp = () => {
    if (isDrawing) {
      setIsDrawing(false);
      extractPixels();
    }
  };

  const draw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing && e.type !== 'pointerdown') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x, y, 14, 0, Math.PI * 2);
    ctx.fill();

    extractPixels();
  };

  const maxPredictedDigit = prediction ? prediction.indexOf(Math.max(...prediction)) : null;

  return (
    <div className="flex flex-col items-center gap-3 bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
      <div className="flex items-center justify-between w-full">
        <span className="text-xs font-semibold text-gray-700 uppercase tracking-wide">
          Draw Digit (0-9)
        </span>
        <button
          onClick={clearCanvas}
          className="text-xs px-2.5 py-1 rounded bg-gray-100 hover:bg-gray-200 text-gray-600 font-medium transition-colors"
        >
          Clear Canvas
        </button>
      </div>

      <div className="relative border-2 border-indigo-200 rounded-lg overflow-hidden cursor-crosshair">
        <canvas
          ref={canvasRef}
          width={160}
          height={160}
          onPointerDown={handlePointerDown}
          onPointerMove={draw}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          className="touch-none bg-slate-900"
        />
      </div>

      {maxPredictedDigit !== null && (
        <div className="flex items-center gap-2 mt-1">
          <span className="text-xs text-gray-500 font-medium">Model Prediction:</span>
          <span className="text-base font-bold text-indigo-600 px-2 py-0.5 rounded bg-indigo-50 border border-indigo-200 font-mono">
            {maxPredictedDigit}
          </span>
          <span className="text-xs text-gray-400 font-mono">
            ({((prediction?.[maxPredictedDigit] || 0) * 100).toFixed(1)}% confidence)
          </span>
        </div>
      )}
    </div>
  );
};
