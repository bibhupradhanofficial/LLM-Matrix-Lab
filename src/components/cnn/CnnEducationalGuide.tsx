// CnnEducationalGuide.tsx
// Comprehensive Educational Guide & Mathematical Breakdown for CNN Convolution Operations
// Built in exact accordance with SelfAttentionMathBreakdown design system & tokens.

import React, { useState } from "react";

export const CnnEducationalGuide: React.FC = () => {
  const [activeTab, setActiveTab] = useState<"overview" | "kernels" | "mechanics" | "math" | "applications" | "pooling" | "all">("all");

  return (
    <div className="w-full space-y-10">
      {/* Section Header */}
      <div className="space-y-3 text-center max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#ebebeb] bg-white px-3.5 py-1.5 text-xs font-mono font-medium text-[#171717] shadow-sm">
          <span className="flex h-2 w-2 rounded-full bg-[#0070f3]" />
          <span>Mathematical Deep Dive</span>
        </div>
        <h2 className="text-3xl font-extrabold tracking-tight text-[#171717] sm:text-4xl">
          CNN Operations: Convolution &amp; Max Pooling Breakdown
        </h2>
        <p className="text-base text-[#666666] leading-relaxed">
          A step-by-step linear algebra and spatial derivation of how Convolutional Neural Networks transform 2D pixel grids into rich feature representations via localized sliding windows, Frobenius inner products, and max pooling downsampling.
        </p>
      </div>

      {/* Quick Dimension Reference Matrix Table */}
      <div className="rounded-xl border border-[#ebebeb] bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between pb-4 border-b border-[#ebebeb]">
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5 text-[#0070f3]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
            </svg>
            <h3 className="text-base font-semibold text-[#171717]">
              CNN Tensor Dimension &amp; Operation Cheat Sheet
            </h3>
          </div>
          <span className="text-xs font-mono text-[#888888]">Standard 2D Vision Setup</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 pt-4 text-center">
          <div className="rounded-lg bg-[#fafafa] p-3 border border-[#ebebeb]">
            <div className="text-xs font-medium text-[#666666]">Input Resolution</div>
            <div className="font-mono text-lg font-bold text-[#171717] mt-1">28 &times; 28</div>
            <div className="text-[11px] text-[#888888]">MNIST (W &times; H)</div>
          </div>
          <div className="rounded-lg bg-[#fafafa] p-3 border border-[#ebebeb]">
            <div className="text-xs font-medium text-[#666666]">Conv Kernel (Valid)</div>
            <div className="font-mono text-lg font-bold text-[#0070f3] mt-1">26 &times; 26</div>
            <div className="text-[11px] text-[#888888]">3&times;3 Kernel, S=1</div>
          </div>
          <div className="rounded-lg bg-[#fafafa] p-3 border border-[#ebebeb]">
            <div className="text-xs font-medium text-[#666666]">Max Pool (2&times;2, S=2)</div>
            <div className="font-mono text-lg font-bold text-[#f5a623] mt-1">14 &times; 14</div>
            <div className="text-[11px] text-[#888888]">75% Area Reduction</div>
          </div>
          <div className="rounded-lg bg-[#fafafa] p-3 border border-[#ebebeb]">
            <div className="text-xs font-medium text-[#666666]">Zero-Padding</div>
            <div className="font-mono text-lg font-bold text-[#171717] mt-1">P = 0 / 1</div>
            <div className="text-[11px] text-[#888888]">Valid vs Same</div>
          </div>
          <div className="rounded-lg bg-[#fafafa] p-3 border border-[#ebebeb]">
            <div className="text-xs font-medium text-[#666666]">Max Pool Formula</div>
            <div className="font-mono text-lg font-bold text-[#10b981] mt-1">&lfloor;(W-K)/S&rfloor;+1</div>
            <div className="text-[11px] text-[#888888]">Spatial Downsampling</div>
          </div>
          <div className="rounded-lg bg-[#fafafa] p-3 border border-[#ebebeb]">
            <div className="text-xs font-medium text-[#666666]">Inner Product</div>
            <div className="font-mono text-lg font-bold text-[#7928ca] mt-1">9 Mults</div>
            <div className="text-[11px] text-[#888888]">&lang;W, K&rang;<sub>F</sub> + Bias</div>
          </div>
        </div>
      </div>

      {/* 5-Module Mathematical Walkthrough Cards */}
      <div className="grid grid-cols-1 gap-8">
        {/* Module 1: Token/Pixel Embeddings & Convolution Foundations */}
        {(activeTab === "overview" || activeTab === "all") && (
          <article className="rounded-2xl border border-[#ebebeb] bg-white p-6 sm:p-8 shadow-sm transition hover:shadow-md space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#ebebeb]">
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#171717] text-white font-mono text-sm font-semibold">
                  01
                </span>
                <h3 className="text-xl font-bold text-[#171717]">
                  Understanding 2D Discrete Convolution Operations
                </h3>
              </div>
              <span className="inline-flex self-start sm:self-auto items-center rounded-md bg-[#fafafa] border border-[#ebebeb] px-2.5 py-1 text-xs font-mono text-[#666666]">
                Input Tensor: X &isin; &Ropf;<sup>H &times; W</sup>
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 space-y-4 text-sm text-[#4d4d4d] leading-relaxed">
                <p>
                  In deep learning, a <strong>2D Convolution Operation</strong> maps a 2D spatial input matrix (such as an image or an intermediate feature map) into a new activation tensor by sliding a small parameterized weight matrix known as a <strong>kernel or filter</strong> across spatial rows and columns.
                </p>
                <p>
                  Unlike standard fully-connected layers (MLPs) that flatten 2D spatial images into 1D vectors and lose geometric proximity, convolutional layers preserve the two-dimensional spatial locality and topological relationships of pixels:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 rounded-lg border border-[#ebebeb] bg-[#fafafa] space-y-1">
                    <span className="font-mono font-bold text-[#0070f3]">1. Spatial Locality</span>
                    <p className="text-[#666666]">Adjacent pixels share edges, motifs, and textures via localized 3&times;3 windows.</p>
                  </div>
                  <div className="p-3 rounded-lg border border-[#ebebeb] bg-[#fafafa] space-y-1">
                    <span className="font-mono font-bold text-[#10b981]">2. Weight Sharing</span>
                    <p className="text-[#666666]">The same 9 weights slide across every pixel, slashing parameter count drastically.</p>
                  </div>
                  <div className="p-3 rounded-lg border border-[#ebebeb] bg-[#fafafa] space-y-1">
                    <span className="font-mono font-bold text-[#f5a623]">3. Equivariance</span>
                    <p className="text-[#666666]">Shifting an edge in the input shifts its activation identically in the output map.</p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 rounded-xl bg-[#171717] text-white p-5 space-y-3 font-mono text-xs border border-[#333333]">
                <div className="text-[#a1a1a1] uppercase text-[11px] tracking-wider border-b border-[#333333] pb-2 flex justify-between">
                  <span>Mathematical Principle</span>
                  <span className="text-[#50e3c2]">Step 1</span>
                </div>
                <div className="text-sm font-semibold text-[#50e3c2] py-2 bg-[#222222] px-3 rounded border border-[#333333]">
                  S(i, j) = (I * K)(i, j) + b
                </div>
                <div className="space-y-1.5 text-[12px] text-[#cccccc]">
                  <div className="flex justify-between">
                    <span className="text-[#888888]">I (Input Image Tensor):</span>
                    <span>[28 &times; 28]</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#888888]">K (Filter Kernel Matrix):</span>
                    <span>[3 &times; 3]</span>
                  </div>
                  <div className="flex justify-between font-bold text-white border-t border-[#333333] pt-1">
                    <span>S (Output Feature Map):</span>
                    <span className="text-[#50e3c2]">[26 &times; 26]</span>
                  </div>
                </div>
              </div>
            </div>
          </article>
        )}

        {/* Module 2: Filter Kernels & Discrete Differential Operators */}
        {(activeTab === "kernels" || activeTab === "all") && (
          <article className="rounded-2xl border border-[#ebebeb] bg-white p-6 sm:p-8 shadow-sm transition hover:shadow-md space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#ebebeb]">
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#171717] text-white font-mono text-sm font-semibold">
                  02
                </span>
                <h3 className="text-xl font-bold text-[#171717]">
                  Filter Kernels: Basic, Prewitt, and Sobel Operators
                </h3>
              </div>
              <span className="inline-flex self-start sm:self-auto items-center rounded-md bg-[#fafafa] border border-[#ebebeb] px-2.5 py-1 text-xs font-mono text-[#666666]">
                Kernel: K &isin; &Ropf;<sup>K<sub>h</sub> &times; K<sub>w</sub></sup>
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 space-y-4 text-sm text-[#4d4d4d] leading-relaxed">
                <p>
                  Kernels are small 3&times;3 matrices that act as spatial differential operators. By configuring opposing positive and negative weights, filters approximate directional derivatives &part;I/&part;x and &part;I/&part;y to detect edges and contours:
                </p>
                <div className="space-y-2.5 text-xs">
                  <div className="p-3 rounded-lg border border-[#ebebeb] bg-[#fafafa]">
                    <strong className="text-[#171717]">1. Basic Edge Filters:</strong>
                    <p className="text-[#666666] mt-0.5">Simple difference filters with equal weights (+1 and -1) across opposing rows or columns. They compute basic first-order finite differences.</p>
                  </div>
                  <div className="p-3 rounded-lg border border-[#ebebeb] bg-[#fafafa]">
                    <strong className="text-[#171717]">2. Prewitt Operators:</strong>
                    <p className="text-[#666666] mt-0.5">Discrete directional gradient filters that compute horizontal and vertical differences with symmetric support across 3 rows or columns.</p>
                  </div>
                  <div className="p-3 rounded-lg border border-[#ebebeb] bg-[#fafafa]">
                    <strong className="text-[#171717]">3. Sobel Gradient Operators:</strong>
                    <p className="text-[#666666] mt-0.5">Assigns double weight (2&times;) to the center element. This introduces Gaussian smoothing orthogonal to the derivative, suppressing high-frequency image noise.</p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 rounded-xl bg-[#171717] text-white p-5 space-y-3 font-mono text-xs border border-[#333333]">
                <div className="text-[#a1a1a1] uppercase text-[11px] tracking-wider border-b border-[#333333] pb-2 flex justify-between">
                  <span>Kernel Matrices</span>
                  <span className="text-[#0070f3]">Step 2</span>
                </div>
                <div className="space-y-2 py-1">
                  <div className="bg-[#222222] p-2 rounded border border-[#333333] text-[#50e3c2]">
                    Top: [[-1, -1, -1], [0, 0, 0], [1, 1, 1]]
                  </div>
                  <div className="bg-[#222222] p-2 rounded border border-[#333333] text-[#50e3c2]">
                    Sobel Top: [[-1, -2, -1], [0, 0, 0], [1, 2, 1]]
                  </div>
                  <div className="bg-[#222222] p-2 rounded border border-[#333333] text-[#f5a623]">
                    Sobel Left: [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]]
                  </div>
                </div>
                <div className="text-[11px] text-[#888888] pt-1">
                  In deep learning, CNNs initialize weights randomly and learn them via backpropagation!
                </div>
              </div>
            </div>
          </article>
        )}

        {/* Module 3: Sliding Window Mechanism & Output Dimension Formula */}
        {(activeTab === "mechanics" || activeTab === "all") && (
          <article className="rounded-2xl border border-[#ebebeb] bg-white p-6 sm:p-8 shadow-sm transition hover:shadow-md space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#ebebeb]">
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#171717] text-white font-mono text-sm font-semibold">
                  03
                </span>
                <h3 className="text-xl font-bold text-[#171717]">
                  The Sliding Window Mechanism & Output Dimension Formula
                </h3>
              </div>
              <span className="inline-flex self-start sm:self-auto items-center rounded-md bg-[#fafafa] border border-[#ebebeb] px-2.5 py-1 text-xs font-mono text-[#0070f3] font-semibold">
                Formula: W<sub>out</sub> = &lfloor;(W - K + 2P)/S&rfloor; + 1
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 space-y-4 text-sm text-[#4d4d4d] leading-relaxed">
                <p>
                  A convolution slides a 3&times;3 kernel across an input image from top-left to bottom-right. At each position, it computes the inner product between the kernel and the underlying input image window to generate a single scalar value in the output feature map.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-lg border border-[#ebebeb] bg-[#fafafa] space-y-1">
                    <strong className="text-[#171717]">Valid Padding (P = 0):</strong>
                    <p className="text-[#666666]">
                      The kernel stays strictly inside image boundaries. For a 28&times;28 image with 3&times;3 kernel and stride 1, output resolution shrinks to (28 - 3)/1 + 1 = <strong>26&times;26</strong>.
                    </p>
                  </div>
                  <div className="p-3 rounded-lg border border-[#ebebeb] bg-[#fafafa] space-y-1">
                    <strong className="text-[#171717]">Same Padding (P = 1):</strong>
                    <p className="text-[#666666]">
                      A 1-pixel border of zeros is padded around the image edges, preserving the full <strong>28&times;28</strong> output resolution.
                    </p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 rounded-xl bg-[#171717] text-white p-5 space-y-3 font-mono text-xs border border-[#333333]">
                <div className="text-[#a1a1a1] uppercase text-[11px] tracking-wider border-b border-[#333333] pb-2 flex justify-between">
                  <span>Output Dimension Equation</span>
                  <span className="text-[#50e3c2]">Step 3</span>
                </div>
                <div className="p-3 bg-[#0d0d0d] rounded-lg border border-[#333333] text-center space-y-1">
                  <div className="text-[#50e3c2] text-sm sm:text-base font-bold tracking-wide">
                    Output = &lfloor;(W - K + 2P) / S&rfloor; + 1
                  </div>
                </div>
                <div className="space-y-1.5 text-[11px] text-[#cccccc] pt-1">
                  <div className="flex justify-between border-b border-[#262626] pb-1">
                    <span className="text-[#888888]">W (Input Size):</span>
                    <span>28</span>
                  </div>
                  <div className="flex justify-between border-b border-[#262626] pb-1">
                    <span className="text-[#888888]">K (Kernel Size):</span>
                    <span>3</span>
                  </div>
                  <div className="flex justify-between border-b border-[#262626] pb-1">
                    <span className="text-[#888888]">P (Padding) &amp; S (Stride):</span>
                    <span>P=0, S=1</span>
                  </div>
                  <div className="flex justify-between font-bold text-white pt-0.5">
                    <span>Feature Map Dimensions:</span>
                    <span className="text-[#50e3c2]">26 &times; 26 (676 values)</span>
                  </div>
                </div>
              </div>
            </div>
          </article>
        )}

        {/* Module 4: Frobenius Inner Product Math */}
        {(activeTab === "math" || activeTab === "all") && (
          <article className="rounded-2xl border border-[#ebebeb] bg-white p-6 sm:p-8 shadow-sm transition hover:shadow-md space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#ebebeb]">
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#171717] text-white font-mono text-sm font-semibold">
                  04
                </span>
                <h3 className="text-xl font-bold text-[#171717]">
                  The Frobenius Inner Product &amp; Activation Math
                </h3>
              </div>
              <span className="inline-flex self-start sm:self-auto items-center rounded-md bg-[#fafafa] border border-[#ebebeb] px-2.5 py-1 text-xs font-mono text-[#666666]">
                &lang;A, B&rang;<sub>F</sub> = Tr(A<sup>T</sup> B)
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 space-y-4 text-sm text-[#4d4d4d] leading-relaxed">
                <p>
                  The asterisk (<code className="font-mono text-[#0070f3]">*</code>) operator in convolutional layers represents the sum of the element-wise matrix product, formally known as the <strong>Frobenius Inner Product</strong> of two matrices:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl border border-[#fecdd3] bg-[#fff1f2] p-4">
                    <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#e11d48]">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#e11d48]" />
                      Positive Activation (Red)
                    </div>
                    <p className="text-xs text-[#666666] mt-1.5 leading-relaxed">
                      Indicates strong positive alignment between the image feature and the filter kernel pattern.
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#bae6fd] bg-[#f0f9ff] p-4">
                    <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#0284c7]">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#0284c7]" />
                      Negative Activation (Blue)
                    </div>
                    <p className="text-xs text-[#666666] mt-1.5 leading-relaxed">
                      Indicates an inverted pattern response where bright pixels coincide with negative weights.
                    </p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 rounded-xl bg-[#171717] text-white p-5 space-y-3 font-mono text-xs border border-[#333333]">
                <div className="text-[#a1a1a1] uppercase text-[11px] tracking-wider border-b border-[#333333] pb-2 flex justify-between">
                  <span>Frobenius Formulation</span>
                  <span className="text-[#7928ca]">Step 4</span>
                </div>
                <div className="space-y-2 py-1">
                  <div className="bg-[#222222] p-2.5 rounded border border-[#333333] text-[#50e3c2]">
                    &lang;W, K&rang;<sub>F</sub> = &sum;<sub>i=0</sub><sup>2</sup> &sum;<sub>j=0</sub><sup>2</sup> W<sub>i,j</sub> &middot; K<sub>i,j</sub>
                  </div>
                  <div className="bg-[#222222] p-2.5 rounded border border-[#333333] text-white text-[11px]">
                    Output = (w00&times;k00) + ... + (w22&times;k22) + Bias
                  </div>
                </div>
                <div className="text-[11px] text-[#888888] pt-1">
                  Sum of 9 multiplications produces the scalar activation at coordinate (r, c).
                </div>
              </div>
            </div>
          </article>
        )}

        {/* Module 5: Max Pooling & Spatial Downsampling */}
        {(activeTab === "pooling" || activeTab === "all") && (
          <article className="rounded-2xl border border-[#ebebeb] bg-white p-6 sm:p-8 shadow-sm transition hover:shadow-md space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#ebebeb]">
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#171717] text-white font-mono text-sm font-semibold">
                  05
                </span>
                <h3 className="text-xl font-bold text-[#171717]">
                  Max Pooling Mechanics &amp; Spatial Downsampling
                </h3>
              </div>
              <span className="inline-flex self-start sm:self-auto items-center rounded-md bg-[#fafafa] border border-[#ebebeb] px-2.5 py-1 text-xs font-mono text-[#f5a623] font-bold">
                y(i, j) = max<sub>(m,n)&isin;W</sub> x(i&middot;s<sub>v</sub> + m, j&middot;s<sub>h</sub> + n)
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 space-y-4 text-sm text-[#4d4d4d] leading-relaxed">
                <p>
                  <strong>Max Pooling</strong> is a non-linear downsampling operation typically placed immediately after convolutional and activation layers. It partitions the input feature map into non-overlapping or strided rectangular windows (typically 2&times;2 with stride 2) and outputs only the <strong>maximum value</strong> from each sub-region.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 rounded-lg border border-[#ebebeb] bg-[#fafafa] space-y-1">
                    <span className="font-mono font-bold text-[#f5a623]">1. Dimensionality Reduction</span>
                    <p className="text-[#666666]">A 2&times;2 filter with stride 2 cuts height and width in half, shrinking memory and FLOPs by 75%.</p>
                  </div>
                  <div className="p-3 rounded-lg border border-[#ebebeb] bg-[#fafafa] space-y-1">
                    <span className="font-mono font-bold text-[#0070f3]">2. Translation Invariance</span>
                    <p className="text-[#666666]">If a feature shifts by 1 pixel within the window, the output max scalar remains identical.</p>
                  </div>
                  <div className="p-3 rounded-lg border border-[#ebebeb] bg-[#fafafa] space-y-1">
                    <span className="font-mono font-bold text-[#10b981]">3. Zero Learnable Params</span>
                    <p className="text-[#666666]">Max pooling requires no weights or biases—it is a deterministic mathematical operator.</p>
                  </div>
                </div>
                <p className="text-xs text-[#666666]">
                  <strong>Gradient Routing during Backpropagation:</strong> Unlike linear convolution where error gradients disperse across all 9 weights, max pooling creates a &ldquo;max switch&rdquo; routing 100% of upstream gradient &part;L/&part;y solely to the single winning input neuron, while non-max pixels receive a zero gradient (&part;L/&part;x = 0).
                </p>
              </div>

              <div className="lg:col-span-5 rounded-xl bg-[#171717] text-white p-5 space-y-3 font-mono text-xs border border-[#333333]">
                <div className="text-[#a1a1a1] uppercase text-[11px] tracking-wider border-b border-[#333333] pb-2 flex justify-between">
                  <span>Downsampling Formula</span>
                  <span className="text-[#f5a623]">Step 5</span>
                </div>
                <div className="p-3 bg-[#0d0d0d] rounded-lg border border-[#333333] text-center space-y-1">
                  <div className="text-[#f5a623] text-sm sm:text-base font-bold tracking-wide">
                    O<sub>h</sub> = &lfloor;(H - F<sub>h</sub>) / S<sub>v</sub>&rfloor; + 1
                  </div>
                  <div className="text-[#f5a623] text-sm sm:text-base font-bold tracking-wide">
                    O<sub>w</sub> = &lfloor;(W - F<sub>w</sub>) / S<sub>h</sub>&rfloor; + 1
                  </div>
                </div>
                <div className="space-y-1.5 text-[11px] text-[#cccccc] pt-1">
                  <div className="flex justify-between border-b border-[#262626] pb-1">
                    <span className="text-[#888888]">Input Tensor:</span>
                    <span>28 &times; 28 (784 px)</span>
                  </div>
                  <div className="flex justify-between border-b border-[#262626] pb-1">
                    <span className="text-[#888888]">Filter (H &times; W) &amp; Stride:</span>
                    <span>2&times;2, S=2</span>
                  </div>
                  <div className="flex justify-between font-bold text-white pt-0.5">
                    <span>Pooled Feature Map:</span>
                    <span className="text-[#f5a623]">14 &times; 14 (196 px)</span>
                  </div>
                </div>
              </div>
            </div>
          </article>
        )}

        {/* Module 6: Deep Vision Networks */}
        {(activeTab === "applications" || activeTab === "all") && (
          <article className="rounded-2xl border border-[#ebebeb] bg-white p-6 sm:p-8 shadow-sm transition hover:shadow-md space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#ebebeb]">
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#171717] text-white font-mono text-sm font-semibold">
                  06
                </span>
                <h3 className="text-xl font-bold text-[#171717]">
                  From Single Convolutions to Deep Vision Networks
                </h3>
              </div>
              <span className="inline-flex self-start sm:self-auto items-center rounded-md bg-[#fafafa] border border-[#ebebeb] px-2.5 py-1 text-xs font-mono text-[#666666]">
                Architecture: Conv &rarr; Activation &rarr; Pooling
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 space-y-3 font-mono text-xs">
                <div className="flex items-start gap-3 rounded-xl border border-[#ebebeb] bg-[#fafafa] p-4">
                  <span className="rounded bg-[#0070f3] text-white px-2 py-0.5 font-bold">Layer 1</span>
                  <div>
                    <strong className="text-[#171717] font-sans">Low-Level Feature Extraction</strong>
                    <p className="text-xs font-sans text-[#666666] mt-1">
                      Detects directional edges, color gradients, and high frequency contours (identical to Sobel and Prewitt filters).
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-xl border border-[#ebebeb] bg-[#fafafa] p-4">
                  <span className="rounded bg-[#10b981] text-white px-2 py-0.5 font-bold">Layer 2–3</span>
                  <div>
                    <strong className="text-[#171717] font-sans">Mid-Level Motifs &amp; Textures</strong>
                    <p className="text-xs font-sans text-[#666666] mt-1">
                      Combines elementary edges into corners, curves, concentric circles, grid meshes, and localized surface textures.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-xl border border-[#ebebeb] bg-[#fafafa] p-4">
                  <span className="rounded bg-[#8b5cf6] text-white px-2 py-0.5 font-bold">Layer 4+</span>
                  <div>
                    <strong className="text-[#171717] font-sans">High-Level Semantic Representations</strong>
                    <p className="text-xs font-sans text-[#666666] mt-1">
                      Aggregates complex parts into recognizable object classes: wheels, eyes, shoe soles, t-shirt sleeves, and entire handwritten digits.
                    </p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 rounded-xl bg-[#171717] text-white p-5 space-y-3 font-mono text-xs border border-[#333333]">
                <div className="text-[#a1a1a1] uppercase text-[11px] tracking-wider border-b border-[#333333] pb-2 flex justify-between">
                  <span>Deep Vision Pipeline</span>
                  <span className="text-[#f5a623]">Step 6</span>
                </div>
                <div className="space-y-2 py-1">
                  <div className="bg-[#222222] p-2.5 rounded border border-[#333333]">
                    <span className="text-[#888888]">1. Spatial Feature Extraction:</span>
                    <div className="text-white mt-0.5">x<sub>1</sub> = ReLU(Conv2D(X, W<sub>1</sub>) + b<sub>1</sub>)</div>
                  </div>
                  <div className="bg-[#222222] p-2.5 rounded border border-[#333333]">
                    <span className="text-[#888888]">2. Spatial Downsampling:</span>
                    <div className="text-[#50e3c2] mt-0.5">x<sub>2</sub> = MaxPool2D(x<sub>1</sub>, 2&times;2)</div>
                  </div>
                </div>
                <div className="text-[11px] text-[#888888] pt-1">
                  Deep stacks progressively expand receptive fields from single pixels to entire semantic objects!
                </div>
              </div>
            </div>
          </article>
        )}
      </div>

      {/* Educational Summary Callout */}
      <div className="rounded-xl border border-[#ebebeb] bg-[#fafafa] p-6 text-sm text-[#4d4d4d] space-y-2 shadow-sm">
        <div className="flex items-center gap-2 font-semibold text-[#171717]">
          <svg className="w-4 h-4 text-[#0070f3]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>Key Architectural Takeaway</span>
        </div>
        <p className="leading-relaxed text-xs sm:text-sm">
          Convolution operations replace expensive full-mesh matrix connections with localized, weight-shared sliding window filters. By computing the Frobenius inner product across receptive fields, CNNs extract translation-equivariant feature maps—enabling computer vision networks (from LeNet and VGG to ResNets and modern Vision Transformers) to capture hierarchical spatial structures with unmatched parameter efficiency.
        </p>
      </div>
    </div>
  );
};
