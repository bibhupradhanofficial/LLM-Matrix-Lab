import React, { useRef, useEffect } from 'react';

interface MetricsChartsProps {
  lossHistory: number[];
  accuracyHistory: number[];
  isClassification: boolean;
}

export const MetricsCharts: React.FC<MetricsChartsProps> = ({
  lossHistory,
  accuracyHistory,
  isClassification,
}) => {
  const lossCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const accCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Render Loss Chart
  useEffect(() => {
    const canvas = lossCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    ctx.clearRect(0, 0, width, height);

    // Background grid
    ctx.strokeStyle = '#ebebeb';
    ctx.lineWidth = 1;
    for (let y = 20; y < height; y += 30) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    if (lossHistory.length < 2) {
      ctx.fillStyle = '#888888';
      ctx.font = '12px Geist Mono, ui-monospace, monospace';
      ctx.fillText('Start training to plot loss curve...', 20, height / 2);
      return;
    }

    const maxLoss = Math.max(...lossHistory, 0.1);
    const minLoss = Math.min(...lossHistory, 0);

    ctx.beginPath();
    ctx.strokeStyle = '#0070f3'; // Vercel link blue stroke
    ctx.lineWidth = 2.5;

    lossHistory.forEach((loss, i) => {
      const x = (i / (lossHistory.length - 1)) * width;
      const normalizedLoss = (loss - minLoss) / (maxLoss - minLoss || 1);
      const y = height - 15 - normalizedLoss * (height - 30);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });

    ctx.stroke();
  }, [lossHistory]);

  // Render Accuracy / MAE Chart
  useEffect(() => {
    const canvas = accCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    ctx.clearRect(0, 0, width, height);

    // Background grid
    ctx.strokeStyle = '#ebebeb';
    ctx.lineWidth = 1;
    for (let y = 20; y < height; y += 30) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    if (accuracyHistory.length < 2) {
      ctx.fillStyle = '#888888';
      ctx.font = '12px Geist Mono, ui-monospace, monospace';
      ctx.fillText('Start training to plot metrics...', 20, height / 2);
      return;
    }

    const maxVal = isClassification ? 100 : Math.max(...accuracyHistory, 0.1);
    const minVal = 0;

    ctx.beginPath();
    ctx.strokeStyle = isClassification ? '#50e3c2' : '#f5a623'; // Cyan for accuracy, amber for MAE
    ctx.lineWidth = 2.5;

    accuracyHistory.forEach((val, i) => {
      const x = (i / (accuracyHistory.length - 1)) * width;
      const normalizedVal = (val - minVal) / (maxVal - minVal || 1);
      const y = height - 15 - normalizedVal * (height - 30);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });

    ctx.stroke();
  }, [accuracyHistory, isClassification]);

  const currentLoss = lossHistory[lossHistory.length - 1] ?? 0;
  const currentAcc = accuracyHistory[accuracyHistory.length - 1] ?? 0;

  return (
    <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 font-sans">
      {/* Loss Chart Card */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#ebebeb] shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-[#171717] font-sans tracking-tight">Training Loss Curve</h3>
            <p className="text-xs text-[#888888] font-sans">Decreasing curve indicates neural network learning</p>
          </div>
          <span className="font-mono text-xs font-bold text-[#0070f3] bg-[#fafafa] border border-[#ebebeb] px-2.5 py-0.5 rounded-full">
            Loss: {currentLoss.toFixed(4)}
          </span>
        </div>
        <div className="h-44 w-full bg-[#fafafa] rounded-xl overflow-hidden border border-[#ebebeb] p-1">
          <canvas ref={lossCanvasRef} width={400} height={170} className="w-full h-full" />
        </div>
      </div>

      {/* Accuracy / Error Chart Card */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#ebebeb] shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-[#171717] font-sans tracking-tight">
              {isClassification ? 'Classification Accuracy (%)' : 'Mean Absolute Error (MAE)'}
            </h3>
            <p className="text-xs text-[#888888] font-sans">
              {isClassification ? 'Higher accuracy = better predictions' : 'Lower MAE = predictions closer to actual target'}
            </p>
          </div>
          <span className={`font-mono text-xs font-bold px-2.5 py-0.5 rounded-full border ${
            isClassification ? 'text-[#0761d1] bg-[#d3e5ff] border-[#0070f3]/30' : 'text-[#ab570a] bg-[#ffefcf] border-[#f5a623]/30'
          }`}>
            {isClassification ? `${currentAcc.toFixed(1)}%` : currentAcc.toFixed(4)}
          </span>
        </div>
        <div className="h-44 w-full bg-[#fafafa] rounded-xl overflow-hidden border border-[#ebebeb] p-1">
          <canvas ref={accCanvasRef} width={400} height={170} className="w-full h-full" />
        </div>
      </div>
    </div>
  );
};
