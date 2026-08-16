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
    <div className="w-full bg-[#171717] border border-[#333333] rounded-2xl p-4 sm:p-6 shadow-xl relative overflow-hidden font-sans">
      {/* Topology Header Info */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#888888] mb-3 border-b border-[#262626] pb-3 font-sans">
        <div className="flex items-center gap-4">
          <span className="font-semibold text-white">Neural Network Topology</span>
          <span className="font-mono bg-[#262626] text-[#50e3c2] px-2.5 py-0.5 rounded-full text-xs">
            {layerSizes.join(' → ')}
          </span>
        </div>
        <div className="flex items-center gap-4 text-[11px] font-mono">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#0070f3] inline-block"></span> Input
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#a1a1a1] inline-block"></span> Hidden
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#50e3c2] inline-block"></span> Output
          </span>
        </div>
      </div>

      {/* SVG Container */}
      <div className="relative w-full aspect-[2/1] min-h-[320px]">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-full preserve-3d select-none"
        >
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
                  ? `rgba(0, 112, 243, ${Math.min(1, 0.3 + absW * 0.5)})` // Vercel link blue positive
                  : `rgba(255, 77, 77, ${Math.min(1, 0.3 + absW * 0.5)})`; // Vercel ship coral negative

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
                    className="transition-all duration-150 cursor-pointer hover:stroke-[#f5a623]"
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
              if (!pt) return null;
              const actVal = layerActivations[nIdx] ?? 0;
              const zVal = snapshot.zValues[lIdx - 1]?.[nIdx] ?? actVal;
              const biasVal = snapshot.biases[lIdx - 1]?.[nIdx] ?? 0;

              // Node radius
              const radius = isInput || isOutput ? 18 : 16;
              const fillOpacity = Math.max(0.2, Math.min(1, actVal));

              const fillColor = isInput
                ? '#0070f3'
                : isOutput
                ? '#50e3c2'
                : '#a1a1a1';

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
                    opacity={fillOpacity * 0.35}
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
                    className="transition-all duration-200 group-hover:stroke-[#50e3c2] group-hover:r-[20px]"
                  />

                  {/* Activation Value Text */}
                  <text
                    x={pt.x}
                    y={pt.y + 4}
                    textAnchor="middle"
                    fill={isOutput ? '#171717' : '#ffffff'}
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
                    fill="#888888"
                    fontSize={10}
                    fontFamily="monospace"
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
            className="absolute z-20 bg-[#0a0a0a]/95 text-white border border-[#333333] px-3.5 py-2.5 rounded-xl text-xs font-mono shadow-2xl backdrop-blur-md pointer-events-none transform -translate-x-1/2 -translate-y-full mb-2"
            style={{
              left: `${(hovered.x / width) * 100}%`,
              top: `${(hovered.y / height) * 100}%`,
            }}
          >
            {hovered.type === 'node' ? (
              <div>
                <div className="font-bold text-[#50e3c2]">
                  Layer {hovered.layerIdx} · Neuron {hovered.neuronIdx! + 1}
                </div>
                <div>Activation (a): {hovered.val.toFixed(4)}</div>
                {hovered.extraInfo && <div className="text-[#888888] text-[11px] mt-0.5">{hovered.extraInfo}</div>}
              </div>
            ) : (
              <div>
                <div className="font-bold text-[#f5a623]">
                  Weight W[{hovered.layerIdx}][{hovered.toNeuronIdx}][{hovered.fromNeuronIdx}]
                </div>
                <div>Weight Value: {hovered.val.toFixed(4)}</div>
                {hovered.extraInfo && <div className="text-[#888888] text-[11px] mt-0.5">{hovered.extraInfo}</div>}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Legend Footer */}
      <div className="flex flex-wrap items-center justify-center gap-4 mt-2 text-[11px] font-mono text-[#888888] pt-2.5 border-t border-[#262626]">
        <div className="flex items-center gap-1.5">
          <span className="w-5 h-1 bg-[#0070f3] rounded"></span> Positive Weight (W &gt; 0)
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-5 h-1 bg-[#ff4d4d] rounded"></span> Negative Weight (W &lt; 0)
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-white border border-[#888888]"></span> Node Opacity = Activation (a)
        </div>
      </div>
    </div>
  );
};
