import React from 'react';

export const EducationalGuide: React.FC = () => {
  return (
    <article className="w-full max-w-4xl mx-auto space-y-8 border-t border-gray-200 pt-8 text-gray-700 leading-relaxed">
      {/* SECTION 1: Problem Neural Networks Solve */}
      <section className="space-y-3">
        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2.5">
          <span className="w-2 h-6 bg-indigo-600 rounded-full inline-block"></span>
          The Problem Neural Networks Solve
        </h2>
        <p className="text-sm text-gray-600">
          Traditional computer software relies on explicit rules. Programmers write conditional logic, loops, and branching criteria for deterministic calculations like sorting data, calculating taxes, or validating form inputs. However, complex real world tasks like image recognition, natural language processing, and medical diagnosis are difficult to reduce to explicit rules.
        </p>
        <p className="text-sm text-gray-600">
          Consider recognizing handwritten numbers or flower species. Lighting, angles, and handwriting variations create virtually infinite permutations. Neural networks solve this by learning mathematical patterns directly from labeled training data. Instead of being manually programmed, they adjust internal parameters through experience.
        </p>
      </section>

      {/* SECTION 2: Representation of Information */}
      <section className="space-y-3">
        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2.5">
          <span className="w-2 h-6 bg-emerald-600 rounded-full inline-block"></span>
          How Information is Represented
        </h2>
        <p className="text-sm text-gray-600">
          A feedforward neural network consists of interconnected layers of computational units called artificial neurons:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="bg-gray-50 p-3.5 rounded-xl border border-gray-200">
            <strong className="text-gray-900 block mb-1">1. Input Layer</strong>
            Receives raw feature vectors (e.g. petal dimensions, car specifications, or image pixel brightness).
          </div>
          <div className="bg-gray-50 p-3.5 rounded-xl border border-gray-200">
            <strong className="text-gray-900 block mb-1">2. Hidden Layers</strong>
            Combines lower level signals into abstract hierarchical representations across successive layers.
          </div>
          <div className="bg-gray-50 p-3.5 rounded-xl border border-gray-200">
            <strong className="text-gray-900 block mb-1">3. Output Layer</strong>
            Produces final prediction targets (classification class probabilities or continuous regression values).
          </div>
        </div>

        <div className="space-y-2 text-sm text-gray-600 pt-2">
          <p>
            <strong>Weights (W):</strong> Connection strength between neurons. Positive weights amplify signals, negative weights suppress signals.
          </p>
          <p>
            <strong>Biases (b):</strong> Adjustable threshold offsets added to weighted sums prior to activation mapping.
          </p>
          <p>
            <strong>Activation Functions:</strong> Introduce non-linearity so deep networks can model complex boundaries. Popular functions include <strong>ReLU</strong>, <strong>Sigmoid</strong>, <strong>Tanh</strong>, and <strong>Softmax</strong>.
          </p>
        </div>
      </section>

      {/* SECTION 3: Learning Dynamics */}
      <section className="space-y-3">
        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2.5">
          <span className="w-2 h-6 bg-purple-600 rounded-full inline-block"></span>
          How Neural Networks Learn
        </h2>
        <p className="text-sm text-gray-600">
          Neural networks begin with random initial weights. Learning occurs across 4 major steps executed iteratively:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="bg-indigo-50/60 border border-indigo-100 p-3 rounded-xl">
            <div className="font-bold text-indigo-700 mb-1">1. Forward Pass</div>
            Signals propagate from input to output layer to generate predictions.
          </div>
          <div className="bg-indigo-50/60 border border-indigo-100 p-3 rounded-xl">
            <div className="font-bold text-indigo-700 mb-1">2. Loss Calculation</div>
            Compares network predictions against true targets using MSE or Cross Entropy.
          </div>
          <div className="bg-indigo-50/60 border border-indigo-100 p-3 rounded-xl">
            <div className="font-bold text-indigo-700 mb-1">3. Backpropagation</div>
            Calculates error gradients backward using calculus and the chain rule.
          </div>
          <div className="bg-indigo-50/60 border border-indigo-100 p-3 rounded-xl">
            <div className="font-bold text-indigo-700 mb-1">4. Gradient Descent</div>
            Adjusts weights in the direction that minimizes loss.
          </div>
        </div>
      </section>

      {/* SECTION 4: Reading the Visualizer */}
      <section className="space-y-3">
        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2.5">
          <span className="w-2 h-6 bg-amber-500 rounded-full inline-block"></span>
          Reading the Graph Visualization
        </h2>
        <ul className="list-disc pl-5 space-y-1 text-sm text-gray-600">
          <li><strong>Node Brightness / Opacity:</strong> Represents activation strength (0.0 to 1.0). Brightly glowing nodes indicate high activation.</li>
          <li><strong>Line Thickness:</strong> Indicates magnitude of weight connection |W|.</li>
          <li><strong>Line Polarity Colors:</strong> Indigo lines represent positive weight connections (W &gt; 0); orange lines represent negative weight connections (W &lt; 0).</li>
          <li><strong>Interactive Inspection:</strong> Hover over any node or edge connection line in the SVG graph to inspect exact activations, biases, weights, and gradient derivatives.</li>
        </ul>
      </section>
    </article>
  );
};
