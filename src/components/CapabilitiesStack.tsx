import React from "react";
import HoverStack, { type HoverStackCard } from "@/components/ui/hover-stack";

export type CapabilitiesLang = "en" | "es" | "ja" | "pt";

const CAPABILITIES_CARDS_MAP: Record<CapabilitiesLang, HoverStackCard[]> = {
  en: [
    {
      id: 1,
      title: "Multi-Model BPE Engine",
      description:
        "Real-time Byte-Pair Encoding (BPE) segmentation powered by WebAssembly (Tiktoken WASM) and HuggingFace tokenizers across OpenAI, Meta Llama 3, DeepSeek, Qwen, and Gemma models.",
      href: "/ai-tokenizer",
      openLabel: "Open Tool",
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
      openLabel: "Open Tool",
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
      openLabel: "Open Tool",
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
      openLabel: "Open Tool",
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
      openLabel: "Open Tool",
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
      openLabel: "Open Tool",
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
      openLabel: "Open Tool",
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
  ],
  es: [
    {
      id: 1,
      title: "Motor BPE Multi-Modelo",
      description:
        "Segmentación Byte-Pair Encoding (BPE) en tiempo real impulsada por WebAssembly (Tiktoken WASM) y tokenizadores HuggingFace en modelos de OpenAI, Llama 3, DeepSeek, Qwen y Gemma.",
      href: "/es/ai-tokenizer",
      openLabel: "Abrir Herramienta",
      tag: "Motor BPE",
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
      title: "Mosaicos y Parches de Visión",
      description:
        "Lienzo interactivo con superposiciones que demuestran el escalado de mosaicos de 512x512 de OpenAI Vision y el cálculo de parches espaciales de 16x16 de Vision Transformer (ViT / CLIP).",
      href: "/es/image-tokenizer",
      openLabel: "Abrir Herramienta",
      tag: "Visión / ViT",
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
      title: "Códices Neuronales de Audio",
      description:
        "Desglose de tokenización de audio que convierte formas de onda y espectrogramas en tokens neuronales con cuantización vectorial residual (RVQ) multi-código.",
      href: "/es/audio-tokenizer",
      openLabel: "Abrir Herramienta",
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
      title: "Eficiencia de Tokens",
      description:
        "Herramienta de optimización de prompts que analiza el desperdicio de tokens, compara formatos de datos (JSON, YAML, Markdown, XML) y muestra diferencias visuales.",
      href: "/es/token-efficiency",
      openLabel: "Abrir Herramienta",
      tag: "Eficiencia de Tokens",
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
      title: "Visualizador de Redes Neuronales",
      description:
        "Entorno de aprendizaje profundo para construir topologías, seguir la retropropagación paso a paso, dibujar dígitos en un lienzo MNIST y analizar fórmulas matemáticas.",
      href: "/es/neural-network",
      openLabel: "Abrir Herramienta",
      tag: "Aprendizaje Profundo",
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
      title: "Motor Transformer 3D",
      description:
        "Visualizador interactivo 3D WebGL que renderiza capa por capa incrustaciones de tokens, proyecciones QKV de auto-atención, MLPs y distribuciones de probabilidad softmax.",
      href: "/es/llm-visualization",
      openLabel: "Abrir Herramienta",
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
      title: "Visualizador de Operaciones CNN",
      description:
        "Laboratorio interactivo de convolución 2D discreta y max pooling espacial. Explora filtros de convolución deslizantes (Sobel, Prewitt, Laplacian), cálculos de producto interno de Frobenius en vivo y submuestreo espacial en dígitos MNIST y matrices personalizadas.",
      href: "/es/cnn",
      openLabel: "Abrir Herramienta",
      tag: "CNN y Visión",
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
  ],
  ja: [
    {
      id: 1,
      title: "マルチモデル BPE エンジン",
      description:
        "WebAssembly（Tiktoken WASM）と HuggingFace トークナイザーを活用し、OpenAI、Llama 3、DeepSeek、Qwen、Gemma モデルにおけるリアルタイム Byte-Pair Encoding (BPE) 分割を実行。",
      href: "/ja/ai-tokenizer",
      openLabel: "ツールを開く",
      tag: "BPE エンジン",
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
      title: "ビジョン タイル ＆ パッチ",
      description:
        "OpenAI Vision の 512x512 タイルスケーリングおよび Vision Transformer (ViT / CLIP) の 16x16 空間パッチ計算を視覚化するオーバーレイ付きインタラクティブキャンバス。",
      href: "/ja/image-tokenizer",
      openLabel: "ツールを開く",
      tag: "ビジョン / ViT",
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
      title: "音声ニューラル コードブック",
      description:
        "音声波形とスペクトログラムをマルチコード残差ベクトル量子化（RVQ）によってニューラルトークンに変換する音声トークン化インスペクター。",
      href: "/ja/audio-tokenizer",
      openLabel: "ツールを開く",
      tag: "音声 RVQ",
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
      title: "トークン効率化",
      description:
        "プロンプトのトークン浪費を分析し、データ形式（JSON、YAML、Markdown、XML）を比較し、視覚的な差分を表示する最適化ツール。",
      href: "/ja/token-efficiency",
      openLabel: "ツールを開く",
      tag: "トークン効率化",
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
      title: "ニューラルネットワーク可視化",
      description:
        "トポロジーの構築、逆伝播のステップ実行、MNIST キャンバスでの手書き数字描画、数式分析が可能なディープラーニング学習環境。",
      href: "/ja/neural-network",
      openLabel: "ツールを開く",
      tag: "ディープラーニング",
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
      title: "3D トランスフォーマー エンジン",
      description:
        "トークン埋め込み、自己注意 QKV 射影、MLP、Softmax 確率分布をレイヤーごとにレンダリングするインタラクティブな 3D WebGL 可視化エンジン。",
      href: "/ja/llm-visualization",
      openLabel: "ツールを開く",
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
      title: "CNN 演算ビジュアライザー",
      description:
        "インタラクティブな2D離散畳み込みと空間マックスプーリングのラボ。スライド式フィルターカーネル（Sobel、Prewitt、Laplacian）、リアルタイムのフロベニウス内積計算、MNIST手書き数字やカスタム行列の空間ダウンサンプリングをステップ実行。",
      href: "/ja/cnn",
      openLabel: "ツールを開く",
      tag: "CNN ＆ ビジョン",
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
  ],
  pt: [
    {
      id: 1,
      title: "Motor BPE Multimodelo",
      description:
        "Segmentação Byte-Pair Encoding (BPE) em tempo real impulsionada por WebAssembly (Tiktoken WASM) e tokenizadores HuggingFace nos modelos OpenAI, Llama 3, DeepSeek, Qwen e Gemma.",
      href: "/pt/ai-tokenizer",
      openLabel: "Abrir Ferramenta",
      tag: "Motor BPE",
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
      title: "Blocos e Patches de Visão",
      description:
        "Tela interativa com sobreposições demonstrando o escalonamento de blocos de 512x512 do OpenAI Vision e o cálculo de patches espaciais de 16x16 de Vision Transformer (ViT / CLIP).",
      href: "/pt/image-tokenizer",
      openLabel: "Abrir Ferramenta",
      tag: "Visão / ViT",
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
      title: "Codebooks Neurais de Áudio",
      description:
        "Divisão de tokenização de áudio convertendo formas de onda e espectrogramas em tokens neurais com quantização vetorial residual (RVQ) multicódigo.",
      href: "/pt/audio-tokenizer",
      openLabel: "Abrir Ferramenta",
      tag: "Áudio RVQ",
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
      title: "Eficiência de Tokens",
      description:
        "Ferramenta de otimização de prompts que analisa o desperdício de tokens, compara formatos de dados (JSON, YAML, Markdown, XML) e mostra diferenças visuais.",
      href: "/pt/token-efficiency",
      openLabel: "Abrir Ferramenta",
      tag: "Eficiência de Tokens",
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
      title: "Visualizador de Redes Neurais",
      description:
        "Ambiente de aprendizado profundo para construir topologias, acompanhar a retropropagação passo a passo, desenhar dígitos na tela MNIST e analisar fórmulas matemáticas.",
      href: "/pt/neural-network",
      openLabel: "Abrir Ferramenta",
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
      title: "Motor Transformer 3D",
      description:
        "Visualizador interativo 3D WebGL renderizando camada por camada incorporações de tokens, projeções QKV de autoatenção, MLPs e distribuições de probabilidade softmax.",
      href: "/pt/llm-visualization",
      openLabel: "Abrir Ferramenta",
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
      title: "Visualizador de Operações CNN",
      description:
        "Laboratório interativo de convolução discreta 2D e max pooling espacial. Explore filtros de kernel deslizantes (Sobel, Prewitt, Laplacian), produtos internos de Frobenius ao vivo e subamostragem espacial em dígitos MNIST e matrizes personalizadas.",
      href: "/pt/cnn",
      openLabel: "Abrir Ferramenta",
      tag: "CNN & Visão",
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
  ],
};

export interface CapabilitiesStackProps {
  className?: string;
  lang?: CapabilitiesLang;
}

export default function CapabilitiesStack({
  className = "",
  lang = "en",
}: CapabilitiesStackProps) {
  const cards = CAPABILITIES_CARDS_MAP[lang] || CAPABILITIES_CARDS_MAP.en;

  return (
    <div className={`w-full overflow-visible py-6 ${className}`}>
      <HoverStack
        cards={cards}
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
