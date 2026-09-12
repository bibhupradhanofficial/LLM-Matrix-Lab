import React from 'react';

export const EducationalGuide: React.FC = () => {
  return (
    <article className="w-full max-w-[1336px] mx-auto space-y-10 border-t border-[#ebebeb] pt-10 text-[#4d4d4d] leading-relaxed font-sans">
      {/* GUIDE HEADER */}
      <div className="space-y-2 text-center max-w-3xl mx-auto pb-2">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#ebebeb] bg-white px-3.5 py-1.5 text-xs font-mono font-medium text-[#171717] shadow-sm">
          <span className="flex h-2 w-2 rounded-full bg-[#0070f3]"></span>
          <span>Comprehensive Technical Guide</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#171717]">
          Deep Learning & Backpropagation Training Guide
        </h2>
        <p className="text-sm text-[#666666]">
          A formal mathematical and conceptual reference on neural network topology, activation functions, loss formulation, calculus chain rule derivations, and gradient descent optimization.
        </p>
      </div>

      {/* SECTION 1: Problem Neural Networks Solve */}
      <section className="space-y-4 rounded-2xl border border-[#ebebeb] bg-white p-6 sm:p-8 shadow-sm">
        <h3 className="text-xl font-semibold text-[#171717] tracking-tight font-sans flex items-center gap-2.5">
          <span className="w-1.5 h-5 bg-[#171717] rounded-full inline-block"></span>
          1. The Problem Neural Networks Solve
        </h3>
        <div className="space-y-3 text-sm text-[#4d4d4d] leading-relaxed">
          <p>
            Traditional computer software relies on explicit rule-based algorithms. Programmers write conditional logic, loops, and branching criteria for deterministic calculations like sorting data, computing taxes, or validating form inputs. However, complex perceptual and predictive tasks—such as recognizing handwritten digits, classifying images, analyzing medical scans, or understanding natural language—are virtually impossible to encode with static rules.
          </p>
          <p>
            Consider recognizing handwritten numbers or flower species. Variations in handwriting stroke, lighting, angle, scale, and noise create practically infinite permutations. Neural networks solve this by acting as universal function approximators. Instead of being manually hard-coded, they automatically learn non-linear mathematical mappings directly from labeled dataset samples by adjusting millions of numerical parameters through iterative experience.
          </p>
        </div>
      </section>

      {/* SECTION 2: Representation of Information & Activation Functions */}
      <section className="space-y-5 rounded-2xl border border-[#ebebeb] bg-white p-6 sm:p-8 shadow-sm">
        <h3 className="text-xl font-semibold text-[#171717] tracking-tight font-sans flex items-center gap-2.5">
          <span className="w-1.5 h-5 bg-[#0070f3] rounded-full inline-block"></span>
          2. Information Representation & Activation Dynamics
        </h3>
        <p className="text-sm text-[#4d4d4d] leading-relaxed">
          A multilayer feedforward neural network organizes artificial neurons into structured sequential layers:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="bg-[#fafafa] p-4 rounded-xl border border-[#ebebeb]">
            <strong className="text-[#171717] font-mono text-sm block mb-1">Input Layer (a<sup>[0]</sup>)</strong>
            <p className="text-[#666666]">Receives raw numerical feature vectors x &isin; &Ropf;<sup>n<sub>0</sub></sup> (e.g., petal length, pixel intensity, or tabular sensors).</p>
          </div>
          <div className="bg-[#fafafa] p-4 rounded-xl border border-[#ebebeb]">
            <strong className="text-[#171717] font-mono text-sm block mb-1">Hidden Layers (a<sup>[l]</sup>)</strong>
            <p className="text-[#666666]">Hierarchically constructs abstract composite representations through successive affine transformations and non-linearities.</p>
          </div>
          <div className="bg-[#fafafa] p-4 rounded-xl border border-[#ebebeb]">
            <strong className="text-[#171717] font-mono text-sm block mb-1">Output Layer (a<sup>[L]</sup>)</strong>
            <p className="text-[#666666]">Outputs prediction targets &ycirc; (class probability distributions or continuous real-valued regression estimates).</p>
          </div>
        </div>

        <div className="space-y-3 text-sm text-[#4d4d4d] leading-relaxed pt-1">
          <p>
            <strong className="text-[#171717] font-medium">Weights (W):</strong> Connection strength between neurons. Positive weights amplify signals, negative weights suppress signals.
          </p>
          <p>
            <strong className="text-[#171717] font-medium">Biases (b):</strong> Adjustable threshold offsets added to weighted sums prior to activation mapping.
          </p>
          <div>
            <p>
              <strong className="text-[#171717] font-medium">Activation Functions:</strong> Introduce non-linearity so deep networks can model complex boundaries. 
            </p>
          </div>
        </div>

        {/* Activation Functions and Derivatives Table */}
        <div className="space-y-3 pt-2">
          <h4 className="text-sm font-semibold text-[#171717] uppercase tracking-wider font-mono text-xs">
            Activation Functions & Their Analytical Derivatives
          </h4>
          <div className="overflow-x-auto rounded-xl border border-[#ebebeb]">
            <table className="w-full text-left text-xs border-collapse font-sans">
              <thead>
                <tr className="bg-[#fafafa] border-b border-[#ebebeb] text-[#171717] font-mono">
                  <th className="p-3">Function</th>
                  <th className="p-3">Formula &sigma;(z)</th>
                  <th className="p-3">Derivative &sigma;&prime;(z)</th>
                  <th className="p-3">Output Range</th>
                  <th className="p-3">Typical Application</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ebebeb] text-[#4d4d4d]">
                <tr className="hover:bg-[#fafafa]">
                  <td className="p-3 font-semibold text-[#171717]">ReLU</td>
                  <td className="p-3 font-mono text-[#0070f3]">max(0, z)</td>
                  <td className="p-3 font-mono text-[#0761d1]">1 if z &gt; 0 else 0</td>
                  <td className="p-3 font-mono">[0, &infin;)</td>
                  <td className="p-3">Default for hidden layers (prevents gradient saturation)</td>
                </tr>
                <tr className="hover:bg-[#fafafa]">
                  <td className="p-3 font-semibold text-[#171717]">Sigmoid</td>
                  <td className="p-3 font-mono text-[#0070f3]">1 / (1 + e<sup>-z</sup>)</td>
                  <td className="p-3 font-mono text-[#0761d1]">&sigma;(z)(1 - &sigma;(z))</td>
                  <td className="p-3 font-mono">(0, 1)</td>
                  <td className="p-3">Binary classification output gating</td>
                </tr>
                <tr className="hover:bg-[#fafafa]">
                  <td className="p-3 font-semibold text-[#171717]">Tanh</td>
                  <td className="p-3 font-mono text-[#0070f3]">(e<sup>z</sup> - e<sup>-z</sup>) / (e<sup>z</sup> + e<sup>-z</sup>)</td>
                  <td className="p-3 font-mono text-[#0761d1]">1 - tanh<sup>2</sup>(z)</td>
                  <td className="p-3 font-mono">(-1, 1)</td>
                  <td className="p-3">Zero-centered hidden representations</td>
                </tr>
                <tr className="hover:bg-[#fafafa]">
                  <td className="p-3 font-semibold text-[#171717]">Softmax</td>
                  <td className="p-3 font-mono text-[#0070f3]">e<sup>z<sub>i</sub></sup> / &sum; e<sup>z<sub>k</sub></sup></td>
                  <td className="p-3 font-mono text-[#0761d1]">S<sub>i</sub>(&delta;<sub>ij</sub> - S<sub>j</sub>)</td>
                  <td className="p-3 font-mono">(0, 1), &sum; = 1</td>
                  <td className="p-3">Multi-class classification probability distributions</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* SECTION 3: Loss Functions & Optimization Objectives */}
      <section className="space-y-4 rounded-2xl border border-[#ebebeb] bg-white p-6 sm:p-8 shadow-sm">
        <h3 className="text-xl font-semibold text-[#171717] tracking-tight font-sans flex items-center gap-2.5">
          <span className="w-1.5 h-5 bg-[#7928ca] rounded-full inline-block"></span>
          3. Loss Functions & Objective Formulation
        </h3>
        <p className="text-sm text-[#4d4d4d] leading-relaxed">
          The loss function <span className="font-mono text-[#171717]">&Lscr;(y, &ycirc;)</span> quantifies the discrepancy between ground truth targets <span className="font-mono text-[#171717]">y</span> and predicted outputs <span className="font-mono text-[#171717]">&ycirc;</span>. The network aims to find a parameter configuration that minimizes this scalar cost over the dataset:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl bg-[#fafafa] p-5 border border-[#ebebeb] space-y-2">
            <span className="font-mono font-bold text-xs uppercase text-[#0070f3] tracking-wider">Regression Objective</span>
            <h4 className="text-sm font-bold text-[#171717]">Mean Squared Error (MSE)</h4>
            <div className="p-2.5 bg-[#171717] text-[#50e3c2] rounded-lg font-mono text-xs border border-[#333333]">
              &Lscr;<sub>MSE</sub> = (1 / 2N) &middot; &sum;<sub>i=1</sub><sup>N</sup> (y<sub>i</sub> - &ycirc;<sub>i</sub>)<sup>2</sup>
            </div>
            <p className="text-xs text-[#666666]">
              Calculates the average squared Euclidean distance. The factor of 1/2 simplifies the derivative during differentiation: <span className="font-mono text-[#171717]">&part;&Lscr; / &part;&ycirc; = &ycirc; - y</span>.
            </p>
          </div>

          <div className="rounded-xl bg-[#fafafa] p-5 border border-[#ebebeb] space-y-2">
            <span className="font-mono font-bold text-xs uppercase text-[#7928ca] tracking-wider">Classification Objective</span>
            <h4 className="text-sm font-bold text-[#171717]">Binary & Categorical Cross-Entropy</h4>
            <div className="p-2.5 bg-[#171717] text-[#50e3c2] rounded-lg font-mono text-xs border border-[#333333]">
              &Lscr;<sub>CE</sub> = - (1 / N) &middot; &sum;<sub>i=1</sub><sup>N</sup> [ y<sub>i</sub> ln(&ycirc;<sub>i</sub>) + (1 - y<sub>i</sub>) ln(1 - &ycirc;<sub>i</sub>) ]
            </div>
            <p className="text-xs text-[#666666]">
              Measures the information-theoretic divergence between true binary or one-hot categorical distributions and predicted Softmax confidence scores.
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 4: Forward Propagation Matrix Equations */}
      <section className="space-y-4 rounded-2xl border border-[#ebebeb] bg-white p-6 sm:p-8 shadow-sm">
        <h3 className="text-xl font-semibold text-[#171717] tracking-tight font-sans flex items-center gap-2.5">
          <span className="w-1.5 h-5 bg-[#50e3c2] rounded-full inline-block"></span>
          4. Forward Propagation Matrix Flow
        </h3>
        <p className="text-sm text-[#4d4d4d] leading-relaxed">
          During inference and forward training evaluation, data flows layer by layer from inputs to outputs through matrix linear algebra:
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-3 text-sm text-[#4d4d4d] leading-relaxed">
            <p>
              For each layer <span className="font-mono text-[#171717]">l &isin; &#123;1, 2, ..., L&#125;</span>:
            </p>
            <ol className="list-decimal list-inside space-y-2 text-xs">
              <li>
                <strong>Pre-activation Linear Aggregation:</strong>
                <p className="pl-4 pt-1 text-[#666666]">
                  The previous layer activations <span className="font-mono text-[#171717]">a<sup>[l-1]</sup> &isin; &Ropf;<sup>n<sub>l-1</sub></sup></span> are multiplied by weight matrix <span className="font-mono text-[#171717]">W<sup>[l]</sup> &isin; &Ropf;<sup>n<sub>l</sub> &times; n<sub>l-1</sub></sup></span> and added to bias vector <span className="font-mono text-[#171717]">b<sup>[l]</sup> &isin; &Ropf;<sup>n<sub>l</sub></sup></span>.
                </p>
              </li>
              <li>
                <strong>Non-linear Activation Mapping:</strong>
                <p className="pl-4 pt-1 text-[#666666]">
                  The resulting pre-activation vector <span className="font-mono text-[#171717]">z<sup>[l]</sup> &isin; &Ropf;<sup>n<sub>l</sub></sup></span> passes through activation function <span className="font-mono text-[#171717]">&sigma;<sup>[l]</sup></span> to yield layer activation <span className="font-mono text-[#171717]">a<sup>[l]</sup></span>.
                </p>
              </li>
            </ol>
          </div>

          <div className="lg:col-span-5 rounded-xl bg-[#171717] text-white p-5 space-y-3 font-mono text-xs border border-[#333333]">
            <div className="text-[#a1a1a1] uppercase text-[11px] tracking-wider border-b border-[#333333] pb-2 flex justify-between">
              <span>Layer Equations</span>
              <span className="text-[#50e3c2]">Forward Pass</span>
            </div>
            <div className="space-y-2 py-1">
              <div className="bg-[#222222] p-2.5 rounded border border-[#333333] text-[#50e3c2]">
                z<sup>[l]</sup> = W<sup>[l]</sup> &middot; a<sup>[l-1]</sup> + b<sup>[l]</sup>
              </div>
              <div className="bg-[#222222] p-2.5 rounded border border-[#333333] text-white">
                a<sup>[l]</sup> = &sigma;<sup>[l]</sup>(z<sup>[l]</sup>)
              </div>
            </div>
            <div className="text-[11px] text-[#888888] pt-1">
              Base input condition: a<sup>[0]</sup> = x (raw sample vector)
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: The Calculus of Backpropagation via Chain Rule */}
      <section className="space-y-5 rounded-2xl border border-[#ebebeb] bg-white p-6 sm:p-8 shadow-sm">
        <h3 className="text-xl font-semibold text-[#171717] tracking-tight font-sans flex items-center gap-2.5">
          <span className="w-1.5 h-5 bg-[#eb367f] rounded-full inline-block"></span>
          5. The Calculus of Backpropagation & The Chain Rule
        </h3>
        <div className="space-y-3 text-sm text-[#4d4d4d] leading-relaxed">
          <p>
            Backpropagation applies the multivariate calculus chain rule to calculate how changes in any individual weight <span className="font-mono text-[#171717]">W<sub>jk</sub><sup>[l]</sup></span> or bias <span className="font-mono text-[#171717]">b<sub>j</sub><sup>[l]</sup></span> impact the global loss <span className="font-mono text-[#171717]">&Lscr;</span>.
          </p>
          <p>
            We define the layer error term <span className="font-mono font-medium text-[#171717]">&delta;<sup>[l]</sup> &isin; &Ropf;<sup>n<sub>l</sub></sup></span> as the partial derivative of loss with respect to pre-activations:
            <span className="font-mono font-semibold text-[#171717]"> &delta;<sup>[l]</sup> = &part;&Lscr; / &part;z<sup>[l]</sup></span>.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
          {/* Output Layer Error */}
          <div className="rounded-xl border border-[#ebebeb] bg-[#fafafa] p-4 space-y-2">
            <span className="font-bold text-[#0070f3] uppercase text-[11px] tracking-wider block">Step A: Output Layer Error (&delta;<sup>[L]</sup>)</span>
            <div className="bg-[#171717] text-white p-3 rounded-lg border border-[#333333] space-y-1">
              <div className="text-[#50e3c2]">&delta;<sup>[L]</sup> = (&part;&Lscr; / &part;a<sup>[L]</sup>) &odot; &sigma;&prime;(z<sup>[L]</sup>)</div>
            </div>
            <p className="font-sans text-[#666666]">
              For MSE loss with linear output or Softmax with Cross-Entropy, this simplifies directly to the prediction error: <span className="font-mono text-[#171717]">&delta;<sup>[L]</sup> = &ycirc; - y</span>.
            </p>
          </div>

          {/* Hidden Layer Error Recurrence */}
          <div className="rounded-xl border border-[#ebebeb] bg-[#fafafa] p-4 space-y-2">
            <span className="font-bold text-[#7928ca] uppercase text-[11px] tracking-wider block">Step B: Hidden Layer Error Recurrence (&delta;<sup>[l]</sup>)</span>
            <div className="bg-[#171717] text-white p-3 rounded-lg border border-[#333333] space-y-1">
              <div className="text-[#50e3c2]">&delta;<sup>[l]</sup> = ((W<sup>[l+1]</sup>)<sup>T</sup> &middot; &delta;<sup>[l+1]</sup>) &odot; &sigma;&prime;(z<sup>[l]</sup>)</div>
            </div>
            <p className="font-sans text-[#666666]">
              The downstream error <span className="font-mono text-[#171717]">&delta;<sup>[l+1]</sup></span> is pulled backward through transposed weight matrix <span className="font-mono text-[#171717]">(W<sup>[l+1]</sup>)<sup>T</sup></span> and multiplied element-wise (&odot;) by local activation derivative <span className="font-mono text-[#171717]">&sigma;&prime;(z<sup>[l]</sup>)</span>.
            </p>
          </div>
        </div>

        {/* Parameter Gradients Box */}
        <div className="rounded-xl bg-[#171717] text-white p-5 space-y-3 font-mono text-xs border border-[#333333]">
          <div className="text-[#a1a1a1] uppercase text-[11px] tracking-wider border-b border-[#333333] pb-2 flex justify-between">
            <span>Weight & Bias Gradient Computation</span>
            <span className="text-[#50e3c2]">Outer Product</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 py-1">
            <div className="bg-[#222222] p-3 rounded border border-[#333333]">
              <span className="text-[#888888] block text-[11px] mb-1">Weight Matrix Gradient:</span>
              <span className="text-[#50e3c2] text-sm">&part;&Lscr; / &part;W<sup>[l]</sup> = &delta;<sup>[l]</sup> &middot; (a<sup>[l-1]</sup>)<sup>T</sup></span>
            </div>
            <div className="bg-[#222222] p-3 rounded border border-[#333333]">
              <span className="text-[#888888] block text-[11px] mb-1">Bias Vector Gradient:</span>
              <span className="text-[#f5a623] text-sm">&part;&Lscr; / &part;b<sup>[l]</sup> = &delta;<sup>[l]</sup></span>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 6: Gradient Descent Optimization & Hyperparameter Tuning */}
      <section className="space-y-4 rounded-2xl border border-[#ebebeb] bg-white p-6 sm:p-8 shadow-sm">
        <h3 className="text-xl font-semibold text-[#171717] tracking-tight font-sans flex items-center gap-2.5">
          <span className="w-1.5 h-5 bg-[#f5a623] rounded-full inline-block"></span>
          6. Gradient Descent Updates & Training Dynamics
        </h3>
        <div className="space-y-3 text-sm text-[#4d4d4d] leading-relaxed">
          <p>
            Once gradients are computed for all layers, parameters are updated in the opposite direction of the gradient slope by learning rate factor <span className="font-mono text-[#171717]">&eta; &gt; 0</span>:
          </p>
          <div className="p-3.5 rounded-xl border border-[#ebebeb] bg-[#fafafa] font-mono text-xs flex flex-wrap gap-6 justify-center text-[#171717]">
            <div><strong>Weights:</strong> W<sup>[l]</sup> &larr; W<sup>[l]</sup> - &eta; &middot; (&part;&Lscr; / &part;W<sup>[l]</sup>)</div>
            <div><strong>Biases:</strong> b<sup>[l]</sup> &larr; b<sup>[l]</sup> - &eta; &middot; (&part;&Lscr; / &part;b<sup>[l]</sup>)</div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-1">
          <div className="p-3.5 rounded-xl border border-[#ebebeb] bg-[#fafafa] space-y-1">
            <strong className="text-[#171717] font-mono block">Learning Rate &eta; Sensitivity</strong>
            <p className="text-[#666666]">
              Too large (&eta; &gt; 0.5) leads to catastrophic numerical divergence and oscillation; too small (&eta; &lt; 0.001) causes extremely sluggish convergence or entrapment in poor local minima.
            </p>
          </div>

          <div className="p-3.5 rounded-xl border border-[#ebebeb] bg-[#fafafa] space-y-1">
            <strong className="text-[#171717] font-mono block">Vanishing Gradients</strong>
            <p className="text-[#666666]">
              In deep networks using Sigmoid/Tanh, multiplying derivatives &le; 0.25 across layers exponentially attenuates error signals toward zero. ReLU solves this with constant unit gradient 1.0.
            </p>
          </div>

          <div className="p-3.5 rounded-xl border border-[#ebebeb] bg-[#fafafa] space-y-1">
            <strong className="text-[#171717] font-mono block">Modern Optimizers</strong>
            <p className="text-[#666666]">
              Algorithms like SGD with Momentum, RMSprop, and Adam adapt per-parameter learning rates dynamically based on moving averages of first and second gradient moments.
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 7: Reading the Graph Visualizer */}
      <section className="space-y-4 rounded-2xl border border-[#ebebeb] bg-white p-6 sm:p-8 shadow-sm">
        <h3 className="text-xl font-semibold text-[#171717] tracking-tight font-sans flex items-center gap-2.5">
          <span className="w-1.5 h-5 bg-[#00dfd8] rounded-full inline-block"></span>
          7. Interactive Visualizer Diagnostic Guide
        </h3>
        <ul className="list-disc pl-5 space-y-2 text-sm text-[#4d4d4d]">
          <li>
            <strong className="text-[#171717]">Node Glow & Fill Opacity:</strong> Represents active neuron activation values <span className="font-mono text-[#171717]">a &isin; [0.0, 1.0]</span>. Brightly glowing nodes indicate high firing intensity.
          </li>
          <li>
            <strong className="text-[#171717]">Connection Line Thickness:</strong> Proportional to absolute weight magnitude <span className="font-mono text-[#171717]">|W|</span>. Thicker lines signify stronger synaptic influence on downstream layers.
          </li>
          <li>
            <strong className="text-[#171717]">Polarity Color Coding:</strong> Blue lines indicate positive excitatory connections (<span className="font-mono text-[#0070f3]">W &gt; 0</span>); coral-red lines indicate negative inhibitory connections (<span className="font-mono text-[#ff4d4d]">W &lt; 0</span>).
          </li>
          <li>
            <strong className="text-[#171717]">Real-time Inspection:</strong> Hover over any node circle or synaptic edge in the topology graph above to inspect real-time numerical activations, biases, weights, and backpropagated gradient derivatives.
          </li>
        </ul>
      </section>
    </article>
  );
};
