import React from 'react';

export const EducationalGuide: React.FC = () => {
  return (
    <article className="w-full max-w-4xl mx-auto space-y-8 border-t border-[#ebebeb] pt-8 text-[#4d4d4d] leading-relaxed font-sans">
      {/* SECTION 1: Problem Neural Networks Solve */}
      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-[#171717] tracking-tight font-sans flex items-center gap-2.5">
          <span className="w-1.5 h-5 bg-[#171717] rounded-full inline-block"></span>
          The problem neural networks solve.
        </h2>
        <p className="text-sm text-[#4d4d4d] leading-relaxed">
          Traditional computer software relies on explicit rules. Programmers write conditional logic, loops, and branching criteria for deterministic calculations like sorting data, calculating taxes, or validating form inputs. However, complex real world tasks like image recognition, natural language processing, and medical diagnosis are difficult to reduce to explicit rules.
        </p>
        <p className="text-sm text-[#4d4d4d] leading-relaxed">
          Consider recognizing handwritten numbers or flower species. Lighting, angles, and handwriting variations create virtually infinite permutations. Neural networks solve this by learning mathematical patterns directly from labeled training data. Instead of being manually programmed, they adjust internal parameters through experience.
        </p>
      </section>

      {/* SECTION 2: Representation of Information */}
      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-[#171717] tracking-tight font-sans flex items-center gap-2.5">
          <span className="w-1.5 h-5 bg-[#0070f3] rounded-full inline-block"></span>
          How information is represented.
        </h2>
        <p className="text-sm text-[#4d4d4d] leading-relaxed">
          A feedforward neural network consists of interconnected layers of computational units called artificial neurons:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="bg-white p-4 rounded-xl border border-[#ebebeb] shadow-sm">
            <strong className="text-[#171717] font-mono block mb-1">1. Input Layer</strong>
            Receives raw feature vectors (e.g. petal dimensions, car specifications, or image pixel brightness).
          </div>
          <div className="bg-white p-4 rounded-xl border border-[#ebebeb] shadow-sm">
            <strong className="text-[#171717] font-mono block mb-1">2. Hidden Layers</strong>
            Combines lower level signals into abstract hierarchical representations across successive layers.
          </div>
          <div className="bg-white p-4 rounded-xl border border-[#ebebeb] shadow-sm">
            <strong className="text-[#171717] font-mono block mb-1">3. Output Layer</strong>
            Produces final prediction targets (classification class probabilities or continuous regression values).
          </div>
        </div>

        <div className="space-y-2 text-sm text-[#4d4d4d] pt-2 leading-relaxed">
          <p>
            <strong className="text-[#171717]">Weights (W):</strong> Connection strength between neurons. Positive weights amplify signals, negative weights suppress signals.
          </p>
          <p>
            <strong className="text-[#171717]">Biases (b):</strong> Adjustable threshold offsets added to weighted sums prior to activation mapping.
          </p>
          <p>
            <strong className="text-[#171717]">Activation Functions:</strong> Introduce non-linearity so deep networks can model complex boundaries. Popular functions include:
          </p>
          <div className="my-2 flex flex-wrap gap-2">
            <span className="rounded-md border border-[#ebebeb] px-2.5 py-1 text-xs font-mono font-semibold bg-[#fafafa] text-[#171717]">ReLU</span>
            <span className="rounded-md border border-[#ebebeb] px-2.5 py-1 text-xs font-mono font-semibold bg-[#d3e5ff] text-[#0761d1]">Sigmoid</span>
            <span className="rounded-md border border-[#ebebeb] px-2.5 py-1 text-xs font-mono font-semibold bg-[#d8ccf1] text-[#4c2889]">Tanh</span>
            <span className="rounded-md border border-[#ebebeb] px-2.5 py-1 text-xs font-mono font-semibold bg-[#fafafa] text-[#50e3c2]">Softmax</span>
          </div>
        </div>
      </section>

      {/* SECTION 3: Learning Dynamics */}
      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-[#171717] tracking-tight font-sans flex items-center gap-2.5">
          <span className="w-1.5 h-5 bg-[#50e3c2] rounded-full inline-block"></span>
          How neural networks learn.
        </h2>
        <p className="text-sm text-[#4d4d4d] leading-relaxed">
          Neural networks begin with random initial weights. Learning occurs across four major steps executed iteratively:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="bg-white border border-[#ebebeb] p-3.5 rounded-xl shadow-sm">
            <div className="font-mono font-bold text-[#0070f3] mb-1">1. Forward Pass</div>
            Signals propagate from input to output layer to generate predictions.
          </div>
          <div className="bg-white border border-[#ebebeb] p-3.5 rounded-xl shadow-sm">
            <div className="font-mono font-bold text-[#0761d1] mb-1">2. Loss Calculation</div>
            Compares network predictions against true targets using MSE or Cross Entropy.
          </div>
          <div className="bg-white border border-[#ebebeb] p-3.5 rounded-xl shadow-sm">
            <div className="font-mono font-bold text-[#7928ca] mb-1">3. Backpropagation</div>
            Calculates error gradients backward using calculus and the chain rule.
          </div>
          <div className="bg-white border border-[#ebebeb] p-3.5 rounded-xl shadow-sm">
            <div className="font-mono font-bold text-[#171717] mb-1">4. Gradient Descent</div>
            Adjusts weights in the direction that minimizes loss.
          </div>
        </div>
      </section>

      {/* SECTION 4: Reading the Visualizer */}
      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-[#171717] tracking-tight font-sans flex items-center gap-2.5">
          <span className="w-1.5 h-5 bg-[#f5a623] rounded-full inline-block"></span>
          Reading the graph visualization.
        </h2>
        <ul className="list-disc pl-5 space-y-1.5 text-sm text-[#4d4d4d]">
          <li><strong className="text-[#171717]">Node Brightness / Opacity:</strong> Represents activation strength (0.0 to 1.0). Brightly glowing nodes indicate high activation.</li>
          <li><strong className="text-[#171717]">Line Thickness:</strong> Indicates magnitude of weight connection |W|.</li>
          <li><strong className="text-[#171717]">Line Polarity Colors:</strong> Blue lines represent positive weight connections (W &gt; 0); coral-red lines represent negative weight connections (W &lt; 0).</li>
          <li><strong className="text-[#171717]">Interactive Inspection:</strong> Hover over any node or edge connection line in the SVG graph to inspect exact activations, biases, weights, and gradient derivatives.</li>
        </ul>
      </section>
    </article>
  );
};
