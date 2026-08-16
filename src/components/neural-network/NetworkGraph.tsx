import React, { useState } from 'react';
import { InspectionSnapshot } from '../../lib/neural-network/engine';
import { DatasetDef } from '../../lib/neural-network/datasets';

interface NetworkGraphProps {
  snapshot: InspectionSnapshot;
  dataset: DatasetDef;
  hiddenSizes: number[];
}

interface HoveredElement {
  type: 'node' | 'edge';
  layerIdx: number;
  neuronIdx?: number;
  fromNeuronIdx?: number;
  toNeuronIdx?: number;
  val: number;
  extraInfo?: string;
  x: number;
  y: number;
}

export const NetworkGraph: React.FC<NetworkGraphProps> = ({ snapshot, dataset, hiddenSizes }) => {
  const [hovered, setHovered] = useState<HoveredElement | null>(null);

  const layerSizes = snapshot?.activations?.length
    ? snapshot.activations.map((layer) => layer.length)
    : [dataset.inputSize, ...hiddenSizes, dataset.outputSize];
  const numLayers = layerSizes.length;

  // Canvas bounds for SVG
  const width = 900;
  const height = 440;
  const paddingX = 100;
  const paddingY = 50;

  const layerXPositions = layerSizes.map((_, i) => {
    return paddingX + (i * (width - 2 * paddingX)) / (numLayers - 1);
  });

  // Calculate neuron coordinates (x, y) for each layer
  const neuronCoords: { x: number; y: number }[][] = layerSizes.map((size, lIdx) => {
    const x = layerXPositions[lIdx];
    const availableHeight = height - 2 * paddingY;
    return Array.from({ length: size }).map((_, nIdx) => {
      const y =
        size === 1
          ? height / 2
          : paddingY + (nIdx * availableHeight) / (size - 1);
      return { x, y };
    });
  });

  return (
    <div className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 shadow-xl relative overflow-hidden">
      {/* Topology Header Info */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 mb-3 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-4">
          <span className="font-semibold text-slate-200">Neural Network Topology</span>
          <span className="font-mono bg-slate-800 text-indigo-400 px-2 py-0.5 rounded">
            {layerSizes.join(' → ')}
          </span>
        </div>
        <div className="flex items-center gap-4 text-[11px]">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-blue-500 inline-block"></span> Input
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-slate-400 inline-block"></span> Hidden
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block"></span> Output
          </span>
        </div>
      </div>

      {/* SVG Container */}
      <div className="relative w-full aspect-[2/1] min-h-[320px]">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-full preserve-3d select-none"
        >
          <defs>
            <radialGradient id="nodeGlowBlue" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#60a5fa" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#2563eb" stopOpacity="0.2" />
            </radialGradient>
            <radialGradient id="nodeGlowEmerald" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#34d399" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#059669" stopOpacity="0.2" />
            </radialGradient>
          </defs>

          {/* LAYER 1: Draw Connection Edges */}
          {snapshot.weights.map((layerW, lIdx) => {
            const fromCoords = neuronCoords[lIdx];
            const toCoords = neuronCoords[lIdx + 1];
            if (!fromCoords || !toCoords) return null;

            return layerW.map((toNeuronWeights, j) => {
              const toPoint = toCoords[j];
              if (!toPoint) return null;

              return toNeuronWeights.map((weightVal, i) => {
                const fromPoint = fromCoords[i];
                if (!fromPoint) return null;
                const isPositive = weightVal >= 0;

                const absW = Math.abs(weightVal);
                const strokeWidth = Math.max(0.75, Math.min(6, absW * 2.5));
                const strokeColor = isPositive
                  ? `rgba(99, 102, 241, ${Math.min(1, 0.25 + absW * 0.5)})` // Indigo positive
                  : `rgba(249, 115, 22, ${Math.min(1, 0.25 + absW * 0.5)})`; // Orange negative

                const gradW = snapshot.gradientsW?.[lIdx]?.[j]?.[i] || 0;

                return (
                  <line
                    key={`e-${lIdx}-${j}-${i}`}
                    x1={fromPoint.x}
                    y1={fromPoint.y}
                    x2={toPoint.x}
                    y2={toPoint.y}
                    stroke={strokeColor}
                    strokeWidth={strokeWidth}
                    className="transition-all duration-150 cursor-pointer hover:stroke-yellow-400"
                    onMouseEnter={() => {
                      setHovered({
                        type: 'edge',
                        layerIdx: lIdx,
                        fromNeuronIdx: i,
                        toNeuronIdx: j,
                        val: weightVal,
                        extraInfo: `Gradient (dL/dW): ${gradW.toFixed(4)}`,
                        x: (fromPoint.x + toPoint.x) / 2,
                        y: (fromPoint.y + toPoint.y) / 2,
                      });
                    }}
                    onMouseLeave={() => setHovered(null)}
                  />
                );
              });
            });
          })}

          {/* LAYER 2: Draw Neuron Nodes */}
          {neuronCoords.map((layerNeurons, lIdx) => {
            const isInput = lIdx === 0;
            const isOutput = lIdx === numLayers - 1;
            const layerActivations = snapshot.activations[lIdx] || [];

            return layerNeurons.map((pt, nIdx) => {
              const actVal = layerActivations[nIdx] ?? 0;
              const zVal = snapshot.zValues[lIdx - 1]?.[nIdx] ?? actVal;
              const biasVal = snapshot.biases[lIdx - 1]?.[nIdx] ?? 0;

              // Node radius
              const radius = isInput || isOutput ? 18 : 16;
              const fillOpacity = Math.max(0.15, Math.min(1, actVal));

              const fillColor = isInput
                ? '#3b82f6'
                : isOutput
                ? '#10b981'
                : '#94a3b8';

              const nodeLabel = isInput
                ? dataset.inputNames[nIdx] || `X${nIdx + 1}`
                : isOutput
                ? dataset.outputNames[nIdx] || `Y${nIdx + 1}`
                : `H${lIdx}_${nIdx + 1}`;

              return (
                <g
                  key={`n-${lIdx}-${nIdx}`}
                  className="cursor-pointer group"
                  onMouseEnter={() => {
                    setHovered({
                      type: 'node',
                      layerIdx: lIdx,
                      neuronIdx: nIdx,
                      val: actVal,
                      extraInfo: isInput
                        ? `Input Value: ${actVal.toFixed(3)}`
                        : `z = ${zVal.toFixed(3)}, b = ${biasVal.toFixed(3)}`,
                      x: pt.x,
                      y: pt.y,
                    });
                  }}
                  onMouseLeave={() => setHovered(null)}
                >
                  {/* Outer activation glow halo */}
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={radius + 4}
                    fill={fillColor}
                    opacity={fillOpacity * 0.4}
                  />

                  {/* Main Node Circle */}
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={radius}
                    fill={fillColor}
                    fillOpacity={fillOpacity}
                    stroke="#ffffff"
                    strokeWidth={2}
                    className="transition-all duration-200 group-hover:stroke-yellow-400 group-hover:r-[20px]"
                  />

                  {/* Activation Value Text */}
                  <text
                    x={pt.x}
                    y={pt.y + 4}
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize={10}
                    fontWeight="bold"
                    fontFamily="monospace"
                    pointerEvents="none"
                  >
                    {actVal.toFixed(2)}
                  </text>

                  {/* Node Label Text Below/Above */}
                  <text
                    x={pt.x}
                    y={pt.y + radius + 14}
                    textAnchor="middle"
                    fill="#94a3b8"
                    fontSize={10}
                    fontFamily="sans-serif"
                    pointerEvents="none"
                  >
                    {nodeLabel}
                  </text>
                </g>
              );
            });
          })}
        </svg>

        {/* Hover Tooltip Overlay */}
        {hovered && (
          <div
            className="absolute z-20 bg-slate-950/95 text-white border border-slate-700 px-3 py-2 rounded-lg text-xs font-mono shadow-2xl backdrop-blur-md pointer-events-none transform -translate-x-1/2 -translate-y-full mb-2"
            style={{
              left: `${(hovered.x / width) * 100}%`,
              top: `${(hovered.y / height) * 100}%`,
            }}
          >
            {hovered.type === 'node' ? (
              <div>
                <div className="font-bold text-indigo-400">
                  Layer {hovered.layerIdx} · Neuron {hovered.neuronIdx! + 1}
                </div>
                <div>Activation (a): {hovered.val.toFixed(4)}</div>
                {hovered.extraInfo && <div className="text-slate-400 text-[11px]">{hovered.extraInfo}</div>}
              </div>
            ) : (
              <div>
                <div className="font-bold text-amber-400">
                  Weight W[{hovered.layerIdx}][{hovered.toNeuronIdx}][{hovered.fromNeuronIdx}]
                </div>
                <div>Weight Value: {hovered.val.toFixed(4)}</div>
                {hovered.extraInfo && <div className="text-slate-400 text-[11px]">{hovered.extraInfo}</div>}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Legend Footer */}
      <div className="flex flex-wrap items-center justify-center gap-4 mt-2 text-[11px] text-slate-400 pt-2 border-t border-slate-800/80">
        <div className="flex items-center gap-1.5">
          <span className="w-5 h-1 bg-indigo-500 rounded"></span> Positive Weight (W &gt; 0)
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-5 h-1 bg-orange-500 rounded"></span> Negative Weight (W &lt; 0)
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-white border border-slate-400"></span> Node Opacity = Activation (a)
        </div>
      </div>
    </div>
  );
};
