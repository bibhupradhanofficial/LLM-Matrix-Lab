import React, { useRef, useState, useEffect } from 'react';

interface CnnDrawCanvasProps {
  onApplyDrawing: (grid: number[][]) => void;
  onCancel: () => void;
}

export const CnnDrawCanvas: React.FC<CnnDrawCanvasProps> = ({ onApplyDrawing, onCancel }) => {
  const [grid, setGrid] = useState<number[][]>(() =>
    Array.from({ length: 28 }, () => Array(28).fill(0))
  );
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [tool, setTool] = useState<'pen' | 'eraser'>('pen');
  const [brushSize, setBrushSize] = useState<number>(1.5);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Redraw canvas on grid state change
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cellSize = canvas.width / 28;

    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let r = 0; r < 28; r++) {
      for (let c = 0; c < 28; c++) {
        const val = grid[r][c];
        if (val > 0) {
          ctx.fillStyle = `rgb(${val}, ${val}, ${val})`;
          ctx.fillRect(c * cellSize, r * cellSize, cellSize, cellSize);
        }
      }
    }

    // Draw subtle grid overlay
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= 28; i++) {
      ctx.beginPath();
      ctx.moveTo(i * cellSize, 0);
      ctx.lineTo(i * cellSize, canvas.height);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, i * cellSize);
      ctx.lineTo(canvas.width, i * cellSize);
      ctx.stroke();
    }
  }, [grid]);

  const paintAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    const cCenter = (x / rect.width) * 28;
    const rCenter = (y / rect.height) * 28;

    setGrid((prev) => {
      const next = prev.map((row) => [...row]);
      const radius = brushSize;
      const targetVal = tool === 'pen' ? 255 : 0;

      for (let dr = -3; dr <= 3; dr++) {
        for (let dc = -3; dc <= 3; dc++) {
          const r = Math.floor(rCenter + dr);
          const c = Math.floor(cCenter + dc);
          if (r >= 0 && r < 28 && c >= 0 && c < 28) {
            const dist = Math.sqrt((r - rCenter) ** 2 + (c - cCenter) ** 2);
            if (dist <= radius) {
              if (tool === 'pen') {
                const intensity = Math.round(targetVal * Math.max(0.2, 1 - dist / (radius + 0.5)));
                next[r][c] = Math.max(next[r][c], intensity);
              } else {
                next[r][c] = 0;
              }
            }
          }
        }
      }
      return next;
    });
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    paintAt(e.clientX, e.clientY);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    paintAt(e.clientX, e.clientY);
  };

  const handleMouseUp = () => setIsDrawing(false);

  // Touch Support
  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    setIsDrawing(true);
    if (e.touches[0]) {
      paintAt(e.touches[0].clientX, e.touches[0].clientY);
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    if (!isDrawing || !e.touches[0]) return;
    paintAt(e.touches[0].clientX, e.touches[0].clientY);
  };

  const handleClear = () => {
    setGrid(Array.from({ length: 28 }, () => Array(28).fill(0)));
  };

  const handleInvert = () => {
    setGrid((prev) => prev.map((row) => row.map((val) => 255 - val)));
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const offCanvas = document.createElement('canvas');
        offCanvas.width = 28;
        offCanvas.height = 28;
        const offCtx = offCanvas.getContext('2d');
        if (!offCtx) return;

        // Draw image resized to 28x28
        offCtx.drawImage(img, 0, 0, 28, 28);
        const imgData = offCtx.getImageData(0, 0, 28, 28);
        const newGrid: number[][] = [];

        for (let r = 0; r < 28; r++) {
          const row: number[] = [];
          for (let c = 0; c < 28; c++) {
            const idx = (r * 28 + c) * 4;
            const rVal = imgData.data[idx];
            const gVal = imgData.data[idx + 1];
            const bVal = imgData.data[idx + 2];
            // Standard luminance conversion
            const lum = Math.round(0.299 * rVal + 0.587 * gVal + 0.114 * bVal);
            row.push(lum);
          }
          newGrid.push(row);
        }
        setGrid(newGrid);
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="rounded-xl border border-[#ebebeb] bg-white p-5 shadow-lg space-y-4 max-w-md mx-auto">
      <div className="flex items-center justify-between border-b border-[#ebebeb] pb-3">
        <div>
          <h3 className="text-sm font-semibold text-[#171717]">28×28 Custom Drawing & Upload</h3>
          <p className="text-xs text-[#666666]">Draw digits, letters, or shapes to convolve in real time.</p>
        </div>
        <button
          onClick={onCancel}
          className="rounded-lg p-1 text-[#888888] hover:bg-[#f5f5f5] hover:text-[#171717] transition-all"
        >
          ✕
        </button>
      </div>

      {/* Canvas Area */}
      <div className="flex justify-center">
        <canvas
          ref={canvasRef}
          width={280}
          height={280}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleMouseUp}
          className="rounded-lg border-2 border-[#171717] cursor-crosshair shadow-md bg-black touch-none"
        />
      </div>

      {/* Tool Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setTool('pen')}
            className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-all ${
              tool === 'pen'
                ? 'bg-[#171717] text-white shadow-xs'
                : 'border border-[#ebebeb] bg-white text-[#666666] hover:bg-[#fafafa]'
            }`}
          >
            ✏️ Pen
          </button>
          <button
            type="button"
            onClick={() => setTool('eraser')}
            className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-all ${
              tool === 'eraser'
                ? 'bg-[#171717] text-white shadow-xs'
                : 'border border-[#ebebeb] bg-white text-[#666666] hover:bg-[#fafafa]'
            }`}
          >
            🧹 Eraser
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="rounded-lg border border-[#ebebeb] bg-white px-2.5 py-1 text-xs font-medium text-[#666666] hover:bg-[#fafafa] transition-all"
          >
            Clear
          </button>
          <button
            type="button"
            onClick={handleInvert}
            className="rounded-lg border border-[#ebebeb] bg-white px-2.5 py-1 text-xs font-medium text-[#666666] hover:bg-[#fafafa] transition-all"
          >
            Invert
          </button>
        </div>

        {/* Brush Size */}
        <div className="flex items-center gap-1.5 text-xs text-[#666666]">
          <span>Size:</span>
          {[1.0, 1.8, 2.5].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setBrushSize(s)}
              className={`h-6 w-6 rounded border text-[11px] font-mono transition-all ${
                brushSize === s
                  ? 'border-[#171717] bg-[#171717] text-white'
                  : 'border-[#ebebeb] bg-white text-[#666666]'
              }`}
            >
              {s === 1.0 ? 'S' : s === 1.8 ? 'M' : 'L'}
            </button>
          ))}
        </div>
      </div>

      {/* Image Upload Input */}
      <div className="flex items-center justify-between gap-2 border-t border-[#ebebeb] pt-3">
        <label className="cursor-pointer text-xs font-medium text-[#0070f3] hover:underline flex items-center gap-1">
          <span>📁 Upload Image File</span>
          <input
            type="file"
            accept="image/png, image/jpeg, image/webp"
            onChange={handleFileUpload}
            className="hidden"
          />
        </label>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-[#ebebeb] bg-white px-3 py-1.5 text-xs font-medium text-[#666666] hover:bg-[#fafafa] transition-all"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onApplyDrawing(grid)}
            className="rounded-lg bg-[#0070f3] px-4 py-1.5 text-xs font-medium text-white shadow-xs hover:bg-[#0060df] transition-all"
          >
            Apply to Visualizer →
          </button>
        </div>
      </div>
    </div>
  );
};
