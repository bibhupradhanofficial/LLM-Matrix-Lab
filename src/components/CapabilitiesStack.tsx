import React from "react";
import HoverStack, { type HoverStackCard } from "@/components/ui/hover-stack";

const CAPABILITIES_CARDS: HoverStackCard[] = [
  {
    id: 1,
    title: "Multi-Model BPE Engine",
    description:
      "Real-time Byte-Pair Encoding (BPE) segmentation powered by WebAssembly (Tiktoken WASM) and HuggingFace tokenizers across OpenAI, Meta Llama 3, DeepSeek, Qwen, and Gemma models.",
    href: "/ai-tokenizer",
    tag: "BPE Engine",
    bg: "#FAF5FF",
    accent: "text-[#171717]",
    iconBg: "bg-purple-100",
    iconColor: "text-purple-600",
    iconBorder: "border-purple-200",
    icon: (
      <svg
        className="h-5 w-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M4 7V4a1 1 0 0 1 1-1h3" />
        <path d="M20 7V4a1 1 0 0 0-1-1h-3" />
        <path d="M4 17v3a1 1 0 0 0 1 1h3" />
        <path d="M20 17v3a1 1 0 0 1-1 1h-3" />
        <rect x="8" y="8" width="8" height="8" rx="1.5" />
      </svg>
    ),
  },
  {
    id: 2,
    title: "Vision Tile & Patch Grid",
    description:
      "Interactive canvas overlays demonstrating OpenAI Vision 512x512 tile scaling breakdown and Vision Transformer (ViT / CLIP) 16x16 spatial patch grid computations.",
    href: "/image-tokenizer",
    tag: "Vision / ViT",
    bg: "#EFF6FF",
    accent: "text-[#171717]",
    iconBg: "bg-blue-100",
    iconColor: "text-blue-600",
    iconBorder: "border-blue-200",
    icon: (
      <svg
        className="h-5 w-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect width="7" height="7" x="3" y="3" rx="1.5" />
        <rect width="7" height="7" x="14" y="3" rx="1.5" />
        <rect width="7" height="7" x="14" y="14" rx="1.5" />
        <rect width="7" height="7" x="3" y="14" rx="1.5" />
      </svg>
    ),
  },
  {
    id: 3,
    title: "Acoustic Audio Codecs",
    description:
      "Audio tokenization breakdown converting acoustic waveforms and spectrograms into multi-codebook residual vector quantization (RVQ) neural tokens.",
    href: "/audio-tokenizer",
    tag: "Audio RVQ",
    bg: "#FFFBEB",
    accent: "text-[#171717]",
    iconBg: "bg-amber-100",
    iconColor: "text-amber-600",
    iconBorder: "border-amber-200",
    icon: (
      <svg
        className="h-5 w-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M2 10v4" />
        <path d="M6 6v12" />
        <path d="M10 3v18" />
        <path d="M14 8v8" />
        <path d="M18 5v14" />
        <path d="M22 10v4" />
      </svg>
    ),
  },
  {
    id: 4,
    title: "Token Efficiency Assistant",
    description:
      "Prompt optimization tool analyzing token waste, comparing structural data formats (JSON, YAML, Markdown, XML), and displaying side-by-side visual diffs.",
    href: "/token-efficiency",
    tag: "Token Efficiency",
    bg: "#F0FDFA",
    accent: "text-[#171717]",
    iconBg: "bg-teal-100",
    iconColor: "text-teal-600",
    iconBorder: "border-teal-200",
    icon: (
      <svg
        className="h-5 w-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
        <path d="M5 3v4" />
        <path d="M19 17v4" />
        <path d="M3 5h4" />
        <path d="M17 19h4" />
      </svg>
    ),
  },
  {
    id: 5,
    title: "Neural Network Visualizer",
    description:
      "Deep learning workbench to construct topologies, step through backpropagation, draw custom digits on an MNIST canvas, and analyze step-by-step math formulas.",
    href: "/neural-network",
    tag: "Deep Learning",
    bg: "#EEF2FF",
    accent: "text-[#171717]",
    iconBg: "bg-indigo-100",
    iconColor: "text-indigo-600",
    iconBorder: "border-indigo-200",
    icon: (
      <svg
        className="h-5 w-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="5" cy="6" r="2.5" />
        <circle cx="5" cy="18" r="2.5" />
        <circle cx="12" cy="12" r="2.5" />
        <circle cx="19" cy="6" r="2.5" />
        <circle cx="19" cy="18" r="2.5" />
        <line x1="7.3" y1="7.8" x2="9.7" y2="10.2" />
        <line x1="7.3" y1="16.2" x2="9.7" y2="13.8" />
        <line x1="14.3" y1="10.2" x2="16.7" y2="7.8" />
        <line x1="14.3" y1="13.8" x2="16.7" y2="16.2" />
      </svg>
    ),
  },
  {
    id: 6,
    title: "3D Transformer Engine",
    description:
      "Interactive 3D WebGL visualizer rendering layer-by-layer token embeddings, self-attention QKV projections, feed-forward MLPs, and softmax probability distributions.",
    href: "/llm-visualization",
    tag: "3D WebGL",
    bg: "#ECFDF5",
    accent: "text-[#171717]",
    iconBg: "bg-emerald-100",
    iconColor: "text-emerald-600",
    iconBorder: "border-emerald-200",
    icon: (
      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
        <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
        <line x1="12" y1="22.08" x2="12" y2="12" />
      </svg>
    ),
  },
  {
    id: 7,
    title: "CNN Operations Visualizer",
    description:
      "Interactive 2D discrete convolution and spatial max pooling laboratory. Step through sliding filter kernels (Sobel, Prewitt, Laplacian), live Frobenius inner products, and spatial downsampling on MNIST digits and custom matrices.",
    href: "/cnn",
    tag: "CNN & Vision",
    bg: "#FFF1F2",
    accent: "text-[#171717]",
    iconBg: "bg-rose-100",
    iconColor: "text-rose-600",
    iconBorder: "border-rose-200",
    icon: (
      <svg
        className="h-5 w-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect width="18" height="18" x="3" y="3" rx="2" />
        <path d="M3 9h18" />
        <path d="M3 15h18" />
        <path d="M9 3v18" />
        <path d="M15 3v18" />
      </svg>
    ),
  },
];

export interface CapabilitiesStackProps {
  className?: string;
}

export default function CapabilitiesStack({ className = "" }: CapabilitiesStackProps) {
  return (
    <div className={`w-full overflow-visible py-6 ${className}`}>
      <HoverStack
        cards={CAPABILITIES_CARDS}
        cardWidth={285}
        cardHeight={395}
        overlap={88}
        hoverLift={38}
        pushDistance={155}
        spread={22}
        rotation={6}
        duration={0.45}
        accentColor="rgba(23, 23, 23, 0.2)"
      />
    </div>
  );
}
