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
    ctx.strokeStyle = '#f1f5f9';
    ctx.lineWidth = 1;
    for (let y = 20; y < height; y += 30) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    if (lossHistory.length < 2) {
      ctx.fillStyle = '#94a3b8';
      ctx.font = '12px sans-serif';
      ctx.fillText('Start training to plot loss curve...', 20, height / 2);
      return;
    }

    const maxLoss = Math.max(...lossHistory, 0.1);
    const minLoss = Math.min(...lossHistory, 0);

    ctx.beginPath();
    ctx.strokeStyle = '#6366f1'; // Indigo stroke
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
    ctx.strokeStyle = '#f1f5f9';
    ctx.lineWidth = 1;
    for (let y = 20; y < height; y += 30) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    if (accuracyHistory.length < 2) {
      ctx.fillStyle = '#94a3b8';
      ctx.font = '12px sans-serif';
      ctx.fillText('Start training to plot metrics...', 20, height / 2);
      return;
    }

    const maxVal = isClassification ? 100 : Math.max(...accuracyHistory, 0.1);
    const minVal = 0;

    ctx.beginPath();
    ctx.strokeStyle = isClassification ? '#10b981' : '#f59e0b'; // Emerald for accuracy, amber for MAE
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
    <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
      {/* Loss Chart Card */}
      <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm space-y-2">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-gray-900">Training Loss Curve</h3>
            <p className="text-xs text-gray-400">Decreasing curve indicates neural network learning</p>
          </div>
          <span className="font-mono text-xs font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded">
            Loss: {currentLoss.toFixed(4)}
          </span>
        </div>
        <div className="h-44 w-full bg-slate-50/50 rounded-xl overflow-hidden border border-gray-100 p-1">
          <canvas ref={lossCanvasRef} width={400} height={170} className="w-full h-full" />
        </div>
      </div>

      {/* Accuracy / Error Chart Card */}
      <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm space-y-2">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-gray-900">
              {isClassification ? 'Classification Accuracy (%)' : 'Mean Absolute Error (MAE)'}
            </h3>
            <p className="text-xs text-gray-400">
              {isClassification ? 'Higher accuracy = better predictions' : 'Lower MAE = predictions closer to actual target'}
            </p>
          </div>
          <span className={`font-mono text-xs font-bold px-2 py-0.5 rounded border ${
            isClassification ? 'text-emerald-600 bg-emerald-50 border-emerald-100' : 'text-amber-600 bg-amber-50 border-amber-100'
          }`}>
            {isClassification ? `${currentAcc.toFixed(1)}%` : currentAcc.toFixed(4)}
          </span>
        </div>
        <div className="h-44 w-full bg-slate-50/50 rounded-xl overflow-hidden border border-gray-100 p-1">
          <canvas ref={accCanvasRef} width={400} height={170} className="w-full h-full" />
        </div>
      </div>
    </div>
  );
};
