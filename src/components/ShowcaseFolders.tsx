"use client"

import * as React from "react"
import GlassFolder, { type FolderFile, type ArtRecipe } from "@/components/ui/glass-folder-cards"

// Brand Spectral Liquid Art Recipes mapped to DESIGN.md and Vercel style mesh gradients
export const BRAND_ART_RECIPES: Record<"tokenizer" | "neuralNetwork" | "cnn" | "llm", ArtRecipe> = {
  // Preview Spectrum: Electric Violet & Highlight Magenta (Tokenizer)
  tokenizer: {
    style: "marble",
    colors: ["#0d0714", "#2e1065", "#7928ca", "#9333ea", "#c084fc", "#ff0080", "#ffffff"],
    scale: 0.65,
    warp: 3.2,
    angle: -0.55,
    gloss: 0.55,
    veins: 0.45,
  },
  // Develop Spectrum: Link Blue & Neon Cyan (Neural Network)
  neuralNetwork: {
    style: "streak",
    colors: ["#040d1a", "#0c2340", "#0070f3", "#2563eb", "#38bdf8", "#00dfd8", "#ffffff"],
    scale: 0.70,
    warp: 1.8,
    angle: -0.45,
    gloss: 0.48,
    veins: 0.1,
  },
  // Ship Spectrum: Laser Red & Radiant Amber (CNN Operations)
  cnn: {
    style: "marble",
    colors: ["#180509", "#3b0811", "#9f1239", "#e11d48", "#ff4d4d", "#f9cb28", "#ffffff"],
    scale: 0.68,
    warp: 3.4,
    angle: 0.75,
    gloss: 0.52,
    veins: 0.42,
  },
  // Quantum Matrix Spectrum: Emerald Matrix & Mint Cyan (LLM 3D Visualizer)
  llm: {
    style: "streak",
    colors: ["#04120a", "#092e1b", "#059669", "#10b981", "#34d399", "#50e3c2", "#ffffff"],
    scale: 0.72,
    warp: 2.2,
    angle: 0.40,
    gloss: 0.50,
    veins: 0.1,
  },
}

// Coordinated mini fluid art recipes for interior feature sheets inside each folder
export const BRAND_FILE_ART = {
  tokenizer: {
    text: {
      style: "marble" as const,
      colors: ["#170c24", "#7928ca", "#a855f7", "#ffffff"],
      scale: 0.65,
      warp: 2.8,
      gloss: 0.5,
      veins: 0.3,
    },
    comparison: {
      style: "streak" as const,
      colors: ["#0f051d", "#9333ea", "#d946ef", "#ffffff"],
      scale: 0.7,
      warp: 1.6,
      gloss: 0.45,
    },
    image: {
      style: "marble" as const,
      colors: ["#1a0826", "#7928ca", "#ff0080", "#ffffff"],
      scale: 0.65,
      warp: 3.0,
      gloss: 0.55,
      veins: 0.4,
    },
    audio: {
      style: "streak" as const,
      colors: ["#12081f", "#6b21a8", "#c084fc", "#ffffff"],
      scale: 0.7,
      warp: 1.8,
      gloss: 0.4,
    },
    efficiency: {
      style: "marble" as const,
      colors: ["#09030e", "#581c87", "#ec4899", "#ffffff"],
      scale: 0.65,
      warp: 2.6,
      gloss: 0.5,
      veins: 0.3,
    },
  },
  neuralNetwork: {
    topology: {
      style: "streak" as const,
      colors: ["#051329", "#0070f3", "#38bdf8", "#ffffff"],
      scale: 0.7,
      warp: 1.6,
      gloss: 0.45,
    },
    loss: {
      style: "streak" as const,
      colors: ["#031024", "#0284c7", "#00dfd8", "#ffffff"],
      scale: 0.72,
      warp: 1.8,
      gloss: 0.48,
    },
  },
  cnn: {
    convolution: {
      style: "marble" as const,
      colors: ["#1f070b", "#e11d48", "#fb7185", "#ffffff"],
      scale: 0.68,
      warp: 3.0,
      gloss: 0.5,
      veins: 0.35,
    },
    pooling: {
      style: "streak" as const,
      colors: ["#1c080d", "#be123c", "#f9cb28", "#ffffff"],
      scale: 0.7,
      warp: 1.8,
      gloss: 0.45,
    },
    math: {
      style: "marble" as const,
      colors: ["#180509", "#ff4d4d", "#fde047", "#ffffff"],
      scale: 0.65,
      warp: 3.2,
      gloss: 0.52,
      veins: 0.4,
    },
  },
  llm: {
    architecture: {
      style: "streak" as const,
      colors: ["#04140b", "#059669", "#34d399", "#ffffff"],
      scale: 0.7,
      warp: 1.8,
      gloss: 0.45,
    },
    attention: {
      style: "streak" as const,
      colors: ["#061a10", "#0d9488", "#50e3c2", "#ffffff"],
      scale: 0.72,
      warp: 2.0,
      gloss: 0.48,
    },
    mlp: {
      style: "marble" as const,
      colors: ["#031209", "#10b981", "#6ee7b7", "#ffffff"],
      scale: 0.65,
      warp: 2.8,
      gloss: 0.5,
      veins: 0.3,
    },
  },
}

interface ShowcaseFoldersProps {
  currentLang?: "en" | "es" | "pt" | "ja"
}

export default function ShowcaseFolders({ currentLang = "en" }: ShowcaseFoldersProps) {
  // Locale route prefix
  const langPrefix = currentLang === "en" ? "" : `/${currentLang}`

  // Data for the 4 primary tabs & their features
  const foldersData = React.useMemo(() => {
    if (currentLang === "es") {
      return [
        {
          id: "ai-tokenizer",
          label: "Suite de Tokenizadores",
          badge: "Suite Multimodal",
          badgeColor: "#9333ea",
          accentColor: "#9333ea",
          route: `Ruta: ${langPrefix}/ai-tokenizer`,
          description:
            "Consola completa de tokenización multi-modelo para Byte-Pair Encoding (BPE), comparación de modelos, mosaicos visuales y códices de audio.",
          href: `${langPrefix}/ai-tokenizer`,
          buttonText: "Explorar Suite de Tokenización",
          art: BRAND_ART_RECIPES.tokenizer,
          seed: 42,
          featuresTitle: "Incluye 5 Herramientas Especializadas:",
          features: [
            { name: "Tokenizador de Texto", dotColor: "#9333ea" },
            { name: "Comparación de Modelos", dotColor: "#10b981" },
            { name: "Tokenizador de Imágenes", dotColor: "#2563eb" },
            { name: "Tokenizador de Audio", dotColor: "#f59e0b" },
            { name: "Asistente de Eficiencia", dotColor: "#0d9488" },
          ],
          icon: (
            <svg className="w-5 h-5 text-purple-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 7V4a1 1 0 0 1 1-1h3" />
              <path d="M20 7V4a1 1 0 0 0-1-1h-3" />
              <path d="M4 17v3a1 1 0 0 0 1 1h3" />
              <path d="M20 17v3a1 1 0 0 1-1 1h-3" />
              <rect x="8" y="8" width="8" height="8" rx="1.5" />
            </svg>
          ),
          files: [
            { name: "Tokenizador de Texto", meta: "Segmentación BPE Subpalabras", art: BRAND_FILE_ART.tokenizer.text, href: `${langPrefix}/ai-tokenizer#text` },
            { name: "Comparación de Modelos", meta: "GPT-4 · Llama 3 · DeepSeek", art: BRAND_FILE_ART.tokenizer.comparison, href: `${langPrefix}/ai-tokenizer#comparison` },
            { name: "Tokenizador de Imágenes", meta: "Mosaicos OpenAI Vision", art: BRAND_FILE_ART.tokenizer.image, href: `${langPrefix}/ai-tokenizer#image` },
            { name: "Tokenizador de Audio", meta: "Códices Acústicos", art: BRAND_FILE_ART.tokenizer.audio, href: `${langPrefix}/ai-tokenizer#audio` },
            { name: "Asistente de Eficiencia", meta: "Optimización de Prompt", art: BRAND_FILE_ART.tokenizer.efficiency, href: `${langPrefix}/ai-tokenizer#efficiency` },
          ] as FolderFile[],
        },
        {
          id: "neural-network",
          label: "Red Neuronal Interactiva",
          badge: "Entrenador Neuronal",
          badgeColor: "#2563eb",
          accentColor: "#2563eb",
          route: `Ruta: ${langPrefix}/neural-network`,
          description:
            "Banco de pruebas de aprendizaje profundo interactivo para configurar, entrenar e inspeccionar arquitecturas con pase hacia adelante y retropropagación.",
          href: `${langPrefix}/neural-network`,
          buttonText: "Abrir Red Neuronal",
          art: BRAND_ART_RECIPES.neuralNetwork,
          seed: 108,
          featuresTitle: "Capacidades del Entrenador:",
          features: [
            { name: "Grafo Topológico SVG", dotColor: "#2563eb" },
            { name: "Retropropagación Paso a Paso", dotColor: "#2563eb" },
            { name: "Datasets XOR e Iris", dotColor: "#2563eb" },
            { name: "Lienzo MNIST", dotColor: "#2563eb" },
            { name: "Curvas de Pérdida y Fórmulas", dotColor: "#2563eb" },
          ],
          icon: (
            <svg className="w-5 h-5 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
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
          files: [
            { name: "Grafo Topológico SVG", meta: "Capas y Nodos Dinámicos", art: BRAND_FILE_ART.neuralNetwork.topology, href: `${langPrefix}/neural-network#topology` },
            { name: "Curvas de Pérdida y Matemáticas", meta: "MSE · Sigmoide · ReLU", art: BRAND_FILE_ART.neuralNetwork.loss, href: `${langPrefix}/neural-network#loss` },
          ] as FolderFile[],
        },
        {
          id: "cnn",
          label: "Operaciones CNN",
          badge: "Visión Artificial",
          badgeColor: "#e11d48",
          accentColor: "#e11d48",
          route: `Ruta: ${langPrefix}/cnn • #convolucion • #max-pooling`,
          description:
            "Domina la convolución discreta 2D y el max pooling espacial. Alterna filtros deslizantes con matemáticas de Frobenius y submuestreo en MNIST.",
          href: `${langPrefix}/cnn`,
          buttonText: "Lanzar Taller CNN",
          art: BRAND_ART_RECIPES.cnn,
          seed: 219,
          featuresTitle: "Capacidades de Visión:",
          features: [
            { name: "Convolución 2D", dotColor: "#e11d48" },
            { name: "Max Pooling Espacial", dotColor: "#e11d48" },
            { name: "Filtros Sobel y Prewitt", dotColor: "#e11d48" },
            { name: "Matemática de Frobenius", dotColor: "#e11d48" },
            { name: "Datasets MNIST y Fashion", dotColor: "#e11d48" },
            { name: "Lienzo de Dibujo y Enlaces", dotColor: "#e11d48" },
          ],
          icon: (
            <svg className="w-5 h-5 text-rose-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <path d="M3 9h18" />
              <path d="M3 15h18" />
              <path d="M9 3v18" />
              <path d="M15 3v18" />
            </svg>
          ),
          files: [
            { name: "Convolución 2D", meta: "Mapas de Características", art: BRAND_FILE_ART.cnn.convolution, href: `${langPrefix}/cnn#convolution` },
            { name: "Max Pooling", meta: "Reducción Espacial", art: BRAND_FILE_ART.cnn.pooling, href: `${langPrefix}/cnn#max-pooling` },
            { name: "Matemática de Frobenius", meta: "Productos Punto de Matrices", art: BRAND_FILE_ART.cnn.math, href: `${langPrefix}/cnn#math` },
          ] as FolderFile[],
        },
        {
          id: "llm-visualization",
          label: "Visualizador 3D de LLM",
          badge: "Arquitectura 3D",
          badgeColor: "#059669",
          accentColor: "#059669",
          route: `Ruta: ${langPrefix}/llm-visualization`,
          description:
            "Animación WebGL 3D interactiva paso a paso de una red neuronal Transformer tipo GPT. Visualiza incrustaciones, auto-atención Q-K-V y probabilidades.",
          href: `${langPrefix}/llm-visualization`,
          buttonText: "Abrir Visualizador 3D",
          art: BRAND_ART_RECIPES.llm,
          seed: 355,
          featuresTitle: "Capas de Arquitectura Clave:",
          features: [
            { name: "Incrustación de Tokens", dotColor: "#059669" },
            { name: "Auto-Atención (Q, K, V)", dotColor: "#059669" },
            { name: "MLP Feed-Forward", dotColor: "#059669" },
            { name: "Probabilidades Softmax", dotColor: "#059669" },
            { name: "Cámara 3D Interactiva", dotColor: "#059669" },
          ],
          icon: (
            <svg className="w-5 h-5 text-emerald-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
              <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
              <line x1="12" y1="22.08" x2="12" y2="12" />
            </svg>
          ),
          files: [
            { name: "Arquitectura Transformer", meta: "Motor Neuronal WebGL 3D", art: BRAND_FILE_ART.llm.architecture, href: `${langPrefix}/llm-visualization` },
            { name: "Auto-Atención (Q, K, V)", meta: "Atención Multi-Cabeza", art: BRAND_FILE_ART.llm.attention, href: `${langPrefix}/llm-visualization#attention` },
            { name: "MLP Feed-Forward", meta: "Expansión Densa y GELU", art: BRAND_FILE_ART.llm.mlp, href: `${langPrefix}/llm-visualization#mlp` },
          ] as FolderFile[],
        },
      ]
    }

    if (currentLang === "pt") {
      return [
        {
          id: "ai-tokenizer",
          label: "Suite de Tokenizadores",
          badge: "Suite Multimodal",
          badgeColor: "#9333ea",
          accentColor: "#9333ea",
          route: `Rota: ${langPrefix}/ai-tokenizer`,
          description:
            "Console completo de tokenização multi-modelo para Byte-Pair Encoding (BPE), comparação de modelos, grades de visão e codecs de áudio.",
          href: `${langPrefix}/ai-tokenizer`,
          buttonText: "Explorar Suite de Tokenização",
          art: BRAND_ART_RECIPES.tokenizer,
          seed: 42,
          featuresTitle: "Inclui 5 Ferramentas Especializadas:",
          features: [
            { name: "Tokenizador de Texto", dotColor: "#9333ea" },
            { name: "Comparação de Modelos", dotColor: "#10b981" },
            { name: "Tokenizador de Imagem", dotColor: "#2563eb" },
            { name: "Tokenizador de Áudio", dotColor: "#f59e0b" },
            { name: "Assistente de Eficiência", dotColor: "#0d9488" },
          ],
          icon: (
            <svg className="w-5 h-5 text-purple-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 7V4a1 1 0 0 1 1-1h3" />
              <path d="M20 7V4a1 1 0 0 0-1-1h-3" />
              <path d="M4 17v3a1 1 0 0 0 1 1h3" />
              <path d="M20 17v3a1 1 0 0 1-1 1h-3" />
              <rect x="8" y="8" width="8" height="8" rx="1.5" />
            </svg>
          ),
          files: [
            { name: "Tokenizador de Texto", meta: "Matriz BPE Subpalavras", art: BRAND_FILE_ART.tokenizer.text, href: `${langPrefix}/ai-tokenizer#text` },
            { name: "Comparação de Modelos", meta: "GPT-4 · Llama 3 · DeepSeek", art: BRAND_FILE_ART.tokenizer.comparison, href: `${langPrefix}/ai-tokenizer#comparison` },
            { name: "Tokenizador de Imagem", meta: "Mosaicos OpenAI Vision", art: BRAND_FILE_ART.tokenizer.image, href: `${langPrefix}/ai-tokenizer#image` },
            { name: "Tokenizador de Áudio", meta: "Codecs Acústicos", art: BRAND_FILE_ART.tokenizer.audio, href: `${langPrefix}/ai-tokenizer#audio` },
            { name: "Assistente de Eficiência", meta: "Otimização de Prompt", art: BRAND_FILE_ART.tokenizer.efficiency, href: `${langPrefix}/ai-tokenizer#efficiency` },
          ] as FolderFile[],
        },
        {
          id: "neural-network",
          label: "Rede Neural Interativa",
          badge: "Treinador Neural",
          badgeColor: "#2563eb",
          accentColor: "#2563eb",
          route: `Rota: ${langPrefix}/neural-network`,
          description:
            "Bancada de deep learning interativa para configurar, treinar e inspecionar redes neurais com propagação direta e retropropagação em tempo real.",
          href: `${langPrefix}/neural-network`,
          buttonText: "Abrir Rede Neural",
          art: BRAND_ART_RECIPES.neuralNetwork,
          seed: 108,
          featuresTitle: "Capacidades do Treinador:",
          features: [
            { name: "Grafo Topológico SVG", dotColor: "#2563eb" },
            { name: "Retropropagação Passo a Passo", dotColor: "#2563eb" },
            { name: "Datasets XOR e Iris", dotColor: "#2563eb" },
            { name: "Inspetor MNIST", dotColor: "#2563eb" },
            { name: "Curvas de Perda e Fórmulas", dotColor: "#2563eb" },
          ],
          icon: (
            <svg className="w-5 h-5 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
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
          files: [
            { name: "Grafo Topológico SVG", meta: "Camadas e Nós Dinâmicos", art: BRAND_FILE_ART.neuralNetwork.topology, href: `${langPrefix}/neural-network#topology` },
            { name: "Curvas de Perda e Fórmulas", meta: "MSE · Sigmoide · ReLU", art: BRAND_FILE_ART.neuralNetwork.loss, href: `${langPrefix}/neural-network#loss` },
          ] as FolderFile[],
        },
        {
          id: "cnn",
          label: "Operações de CNN",
          badge: "Visão Computacional",
          badgeColor: "#e11d48",
          accentColor: "#e11d48",
          route: `Rota: ${langPrefix}/cnn • #convolucao • #max-pooling`,
          description:
            "Domine convolução discreta 2D e max pooling espacial em CNNs. Alterne filtros deslizantes com matemática de Frobenius e amostragem no MNIST.",
          href: `${langPrefix}/cnn`,
          buttonText: "Lançar Bancada CNN",
          art: BRAND_ART_RECIPES.cnn,
          seed: 219,
          featuresTitle: "Capacidades de Visão:",
          features: [
            { name: "Convolução 2D Discreta", dotColor: "#e11d48" },
            { name: "Max Pooling Espacial", dotColor: "#e11d48" },
            { name: "Filtros Sobel e Prewitt", dotColor: "#e11d48" },
            { name: "Matemática de Frobenius", dotColor: "#e11d48" },
            { name: "Datasets MNIST e Fashion", dotColor: "#e11d48" },
            { name: "Canvas de Desenho Livre", dotColor: "#e11d48" },
          ],
          icon: (
            <svg className="w-5 h-5 text-rose-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <path d="M3 9h18" />
              <path d="M3 15h18" />
              <path d="M9 3v18" />
              <path d="M15 3v18" />
            </svg>
          ),
          files: [
            { name: "Convolução 2D", meta: "Mapas de Características", art: BRAND_FILE_ART.cnn.convolution, href: `${langPrefix}/cnn#convolution` },
            { name: "Max Pooling", meta: "Redução Espacial", art: BRAND_FILE_ART.cnn.pooling, href: `${langPrefix}/cnn#max-pooling` },
            { name: "Matemática de Frobenius", meta: "Produtos Escalares Matriciais", art: BRAND_FILE_ART.cnn.math, href: `${langPrefix}/cnn#math` },
          ] as FolderFile[],
        },
        {
          id: "llm-visualization",
          label: "Visualizador 3D de LLM",
          badge: "Arquitetura 3D",
          badgeColor: "#059669",
          accentColor: "#059669",
          route: `Rota: ${langPrefix}/llm-visualization`,
          description:
            "Animação 3D WebGL interativa de uma rede Transformer estilo GPT. Visualize projeções de embeddings, auto-atenção Q-K-V e probabilidades finais.",
          href: `${langPrefix}/llm-visualization`,
          buttonText: "Abrir Visualizador 3D",
          art: BRAND_ART_RECIPES.llm,
          seed: 355,
          featuresTitle: "Camadas de Arquitetura Principais:",
          features: [
            { name: "Incorporação de Tokens", dotColor: "#059669" },
            { name: "Auto-Atenção (Q, K, V)", dotColor: "#059669" },
            { name: "MLP Feed-Forward", dotColor: "#059669" },
            { name: "Probabilidades Softmax", dotColor: "#059669" },
            { name: "Controles de Câmera 3D", dotColor: "#059669" },
          ],
          icon: (
            <svg className="w-5 h-5 text-emerald-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
              <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
              <line x1="12" y1="22.08" x2="12" y2="12" />
            </svg>
          ),
          files: [
            { name: "Arquitetura Transformer", meta: "Motor Neural WebGL 3D", art: BRAND_FILE_ART.llm.architecture, href: `${langPrefix}/llm-visualization` },
            { name: "Auto-Atenção (Q, K, V)", meta: "Atenção Multi-Cabeça", art: BRAND_FILE_ART.llm.attention, href: `${langPrefix}/llm-visualization#attention` },
            { name: "MLP Feed-Forward", meta: "Expansão Densa e GELU", art: BRAND_FILE_ART.llm.mlp, href: `${langPrefix}/llm-visualization#mlp` },
          ] as FolderFile[],
        },
      ]
    }

    if (currentLang === "ja") {
      return [
        {
          id: "ai-tokenizer",
          label: "AI トークナイザー",
          badge: "マルチモーダル",
          badgeColor: "#9333ea",
          accentColor: "#9333ea",
          route: `ルート: ${langPrefix}/ai-tokenizer`,
          description:
            "Byte-Pair Encoding (BPE)、モデル効率の比較、OpenAI Vision タイル、音響オーディオ トークン コードブックのためのコンソール。",
          href: `${langPrefix}/ai-tokenizer`,
          buttonText: "トークナイザーを開く",
          art: BRAND_ART_RECIPES.tokenizer,
          seed: 42,
          featuresTitle: "5つの専門ツールを搭載:",
          features: [
            { name: "テキスト トークナイザー", dotColor: "#9333ea" },
            { name: "モデル効率の比較", dotColor: "#10b981" },
            { name: "画像トークナイザー", dotColor: "#2563eb" },
            { name: "音声トークナイザー", dotColor: "#f59e0b" },
            { name: "トークン効率化アシスタント", dotColor: "#0d9488" },
          ],
          icon: (
            <svg className="w-5 h-5 text-purple-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 7V4a1 1 0 0 1 1-1h3" />
              <path d="M20 7V4a1 1 0 0 0-1-1h-3" />
              <path d="M4 17v3a1 1 0 0 0 1 1h3" />
              <path d="M20 17v3a1 1 0 0 1-1 1h-3" />
              <rect x="8" y="8" width="8" height="8" rx="1.5" />
            </svg>
          ),
          files: [
            { name: "テキスト トークナイザー", meta: "BPE サブワード分割", art: BRAND_FILE_ART.tokenizer.text, href: `${langPrefix}/ai-tokenizer#text` },
            { name: "モデル効率の比較", meta: "GPT-4 · Llama 3 · DeepSeek", art: BRAND_FILE_ART.tokenizer.comparison, href: `${langPrefix}/ai-tokenizer#comparison` },
            { name: "画像トークナイザー", meta: "Vision パッチ タイル", art: BRAND_FILE_ART.tokenizer.image, href: `${langPrefix}/ai-tokenizer#image` },
            { name: "音声トークナイザー", meta: "音響コードブック", art: BRAND_FILE_ART.tokenizer.audio, href: `${langPrefix}/ai-tokenizer#audio` },
            { name: "トークン効率化アシスタント", meta: "プロンプト最適化", art: BRAND_FILE_ART.tokenizer.efficiency, href: `${langPrefix}/ai-tokenizer#efficiency` },
          ] as FolderFile[],
        },
        {
          id: "neural-network",
          label: "ニューラル ネットワーク",
          badge: "学習シミュレーター",
          badgeColor: "#2563eb",
          accentColor: "#2563eb",
          route: `ルート: ${langPrefix}/neural-network`,
          description:
            "カスタム ニューラル ネットワーク アーキテクチャを構成、トレーニング、インスペクトする対話型ディープラーニング ワークベンチ。",
          href: `${langPrefix}/neural-network`,
          buttonText: "シミュレーターを起動",
          art: BRAND_ART_RECIPES.neuralNetwork,
          seed: 108,
          featuresTitle: "トレーナー主要機能:",
          features: [
            { name: "SVGトポロジーグラフ", dotColor: "#2563eb" },
            { name: "段階的誤差逆伝播法", dotColor: "#2563eb" },
            { name: "XOR · Iris データセット", dotColor: "#2563eb" },
            { name: "MNIST 手書きキャンバス", dotColor: "#2563eb" },
            { name: "損失曲線と活性化関数", dotColor: "#2563eb" },
          ],
          icon: (
            <svg className="w-5 h-5 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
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
          files: [
            { name: "トポロジ SVG グラフ", meta: "動的レイヤー可視化", art: BRAND_FILE_ART.neuralNetwork.topology, href: `${langPrefix}/neural-network#topology` },
            { name: "損失曲線と活性化関数", meta: "MSE · Sigmoid · ReLU", art: BRAND_FILE_ART.neuralNetwork.loss, href: `${langPrefix}/neural-network#loss` },
          ] as FolderFile[],
        },
        {
          id: "cnn",
          label: "CNN 演算ビジュアライザー",
          badge: "コンピュータ ビジョン",
          badgeColor: "#e11d48",
          accentColor: "#e11d48",
          route: `ルート: ${langPrefix}/cnn • #畳み込み • #プーリング`,
          description:
            "2D 離散畳み込みと空間マックス プーリングを直感的に学習。スライドするカーネルとフロベニウス内積演算を体験。",
          href: `${langPrefix}/cnn`,
          buttonText: "CNN ワークベンチを起動",
          art: BRAND_ART_RECIPES.cnn,
          seed: 219,
          featuresTitle: "ビジョン演算機能:",
          features: [
            { name: "2D 離散畳み込み", dotColor: "#e11d48" },
            { name: "マックス プーリング", dotColor: "#e11d48" },
            { name: "Sobel / Prewitt フィルター", dotColor: "#e11d48" },
            { name: "フロベニウス行列演算", dotColor: "#e11d48" },
            { name: "MNIST / Fashion データ", dotColor: "#e11d48" },
            { name: "フリーハンド描画機能", dotColor: "#e11d48" },
          ],
          icon: (
            <svg className="w-5 h-5 text-rose-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <path d="M3 9h18" />
              <path d="M3 15h18" />
              <path d="M9 3v18" />
              <path d="M15 3v18" />
            </svg>
          ),
          files: [
            { name: "2D 離散畳み込み", meta: "特徴マップ フィルター", art: BRAND_FILE_ART.cnn.convolution, href: `${langPrefix}/cnn#convolution` },
            { name: "マックス プーリング", meta: "空間ダウンサンプラー", art: BRAND_FILE_ART.cnn.pooling, href: `${langPrefix}/cnn#max-pooling` },
            { name: "フロベニウス行列演算", meta: "リアルタイム内積計算", art: BRAND_FILE_ART.cnn.math, href: `${langPrefix}/cnn#math` },
          ] as FolderFile[],
        },
        {
          id: "llm-visualization",
          label: "3D LLM ビジュアライザー",
          badge: "3D アーキテクチャ",
          badgeColor: "#059669",
          accentColor: "#059669",
          route: `ルート: ${langPrefix}/llm-visualization`,
          description:
            "GPT スタイル Transformer ニューラル ネットワークの対話型 3D WebGL アニメーション。埋め込み、自己注意 Q-K-V、Softmax 確率を可視化。",
          href: `${langPrefix}/llm-visualization`,
          buttonText: "3D ビジュアライザーを開く",
          art: BRAND_ART_RECIPES.llm,
          seed: 355,
          featuresTitle: "主要アーキテクチャ層:",
          features: [
            { name: "トークン埋め込み", dotColor: "#059669" },
            { name: "自己注意 (Q, K, V)", dotColor: "#059669" },
            { name: "Feed-Forward MLP", dotColor: "#059669" },
            { name: "Softmax 確率分布", dotColor: "#059669" },
            { name: "対話型 3D カメラ", dotColor: "#059669" },
          ],
          icon: (
            <svg className="w-5 h-5 text-emerald-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
              <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
              <line x1="12" y1="22.08" x2="12" y2="12" />
            </svg>
          ),
          files: [
            { name: "Transformer アーキテクチャ", meta: "3D WebGL ニューラル エンジン", art: BRAND_FILE_ART.llm.architecture, href: `${langPrefix}/llm-visualization` },
            { name: "自己注意 (Q, K, V)", meta: "マルチヘッド アテンション", art: BRAND_FILE_ART.llm.attention, href: `${langPrefix}/llm-visualization#attention` },
            { name: "Feed-Forward MLP", meta: "4倍密結合 & GELU", art: BRAND_FILE_ART.llm.mlp, href: `${langPrefix}/llm-visualization#mlp` },
          ] as FolderFile[],
        },
      ]
    }

    // Default English
    return [
      {
        id: "ai-tokenizer",
        label: "AI Tokenizer",
        badge: "Multimodal Suite",
        badgeColor: "#9333ea",
        accentColor: "#9333ea",
        route: "Route: /ai-tokenizer",
        description:
          "Complete multi-model tokenizer console for Byte-Pair Encoding (BPE), side-by-side model efficiency comparison, OpenAI Vision tile grids, acoustic audio token codebooks, and prompt optimization.",
        href: "/ai-tokenizer",
        buttonText: "Explore AI Tokenizer Suite",
        art: BRAND_ART_RECIPES.tokenizer,
        seed: 42,
        featuresTitle: "Includes 5 Specialized Tools:",
        features: [
          { name: "Text Tokenizer", dotColor: "#9333ea" },
          { name: "Model Comparison", dotColor: "#10b981" },
          { name: "Image Tokenizer", dotColor: "#2563eb" },
          { name: "Audio Tokenizer", dotColor: "#f59e0b" },
          { name: "Token Efficiency Assistant", dotColor: "#0d9488" },
        ],
        icon: (
          <svg className="w-5 h-5 text-purple-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 7V4a1 1 0 0 1 1-1h3" />
            <path d="M20 7V4a1 1 0 0 0-1-1h-3" />
            <path d="M4 17v3a1 1 0 0 0 1 1h3" />
            <path d="M20 17v3a1 1 0 0 1-1 1h-3" />
            <rect x="8" y="8" width="8" height="8" rx="1.5" />
          </svg>
        ),
        files: [
          { name: "Text Tokenizer", meta: "BPE Subword Matrix", art: BRAND_FILE_ART.tokenizer.text, href: "/ai-tokenizer#text" },
          { name: "Model Comparison", meta: "GPT-4 · Llama 3 · DeepSeek", art: BRAND_FILE_ART.tokenizer.comparison, href: "/ai-tokenizer#comparison" },
          { name: "Image Tokenizer", meta: "OpenAI Vision Patches", art: BRAND_FILE_ART.tokenizer.image, href: "/ai-tokenizer#image" },
          { name: "Audio Tokenizer", meta: "Acoustic Codebooks", art: BRAND_FILE_ART.tokenizer.audio, href: "/ai-tokenizer#audio" },
          { name: "Token Efficiency", meta: "Prompt Cost Optimizer", art: BRAND_FILE_ART.tokenizer.efficiency, href: "/ai-tokenizer#efficiency" },
        ] as FolderFile[],
      },
      {
        id: "neural-network",
        label: "Neural Network Visualizer",
        badge: "Neural Trainer",
        badgeColor: "#2563eb",
        accentColor: "#2563eb",
        route: "Route: /neural-network",
        description:
          "Interactive deep learning workbench to configure, train, and inspect custom neural network architectures with real-time forward pass, backpropagation, and loss curves.",
        href: "/neural-network",
        buttonText: "Launch Neural Network Visualizer",
        art: BRAND_ART_RECIPES.neuralNetwork,
        seed: 108,
        featuresTitle: "Trainer Capabilities:",
        features: [
          { name: "Topology SVG Graph", dotColor: "#2563eb" },
          { name: "Step-by-Step Backprop", dotColor: "#2563eb" },
          { name: "XOR / Iris Datasets", dotColor: "#2563eb" },
          { name: "MNIST Canvas Inspector", dotColor: "#2563eb" },
          { name: "Loss Curves & Math", dotColor: "#2563eb" },
        ],
        icon: (
          <svg className="w-5 h-5 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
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
        files: [
          { name: "Topology SVG Graph", meta: "Dynamic Layer Nodes", art: BRAND_FILE_ART.neuralNetwork.topology, href: "/neural-network#topology" },
          { name: "Loss Curves & Math", meta: "MSE · Sigmoid · ReLU", art: BRAND_FILE_ART.neuralNetwork.loss, href: "/neural-network#loss" },
        ] as FolderFile[],
      },
      {
        id: "cnn",
        label: "CNN Operations Visualizer",
        badge: "Computer Vision",
        badgeColor: "#e11d48",
        accentColor: "#e11d48",
        route: "Route: /cnn • #convolution • #max-pooling",
        description:
          "Master 2D discrete convolution and spatial max pooling in CNNs. Toggle between sliding filter kernels with live Frobenius math and spatial downsamplers on MNIST digits and drawings.",
        href: "/cnn",
        buttonText: "Launch CNN Operations Workbench",
        art: BRAND_ART_RECIPES.cnn,
        seed: 219,
        featuresTitle: "Vision Capabilities:",
        features: [
          { name: "2D Discrete Convolution", dotColor: "#e11d48" },
          { name: "Max Pooling Downsampler", dotColor: "#e11d48" },
          { name: "Sobel & Prewitt Filters", dotColor: "#e11d48" },
          { name: "Live Frobenius Math", dotColor: "#e11d48" },
          { name: "MNIST & Fashion Datasets", dotColor: "#e11d48" },
          { name: "Freehand Canvas & Deeplinks", dotColor: "#e11d48" },
        ],
        icon: (
          <svg className="w-5 h-5 text-rose-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <path d="M3 9h18" />
            <path d="M3 15h18" />
            <path d="M9 3v18" />
            <path d="M15 3v18" />
          </svg>
        ),
        files: [
          { name: "2D Discrete Convolution", meta: "Sliding Feature Maps", art: BRAND_FILE_ART.cnn.convolution, href: "/cnn#convolution" },
          { name: "Max Pooling Downsampler", meta: "Spatial Dimension Reduction", art: BRAND_FILE_ART.cnn.pooling, href: "/cnn#max-pooling" },
          { name: "Live Frobenius Math", meta: "Matrix Dot Products", art: BRAND_FILE_ART.cnn.math, href: "/cnn#math" },
        ] as FolderFile[],
      },
      {
        id: "llm-visualization",
        label: "LLM 3D Visualizer",
        badge: "3D Architecture",
        badgeColor: "#059669",
        accentColor: "#059669",
        route: "Route: /llm-visualization",
        description:
          "Step-by-step interactive 3D WebGL animation of a GPT-style Transformer neural network. Visualize token embedding projections, self-attention query-key-value matrix math, and output probabilities.",
        href: "/llm-visualization",
        buttonText: "Launch 3D LLM Visualizer",
        art: BRAND_ART_RECIPES.llm,
        seed: 355,
        featuresTitle: "Key Architecture Layers:",
        features: [
          { name: "Token Embedding", dotColor: "#059669" },
          { name: "Self-Attention (Q, K, V)", dotColor: "#059669" },
          { name: "Feed-Forward MLP", dotColor: "#059669" },
          { name: "Softmax Probabilities", dotColor: "#059669" },
          { name: "Interactive 3D Camera Controls", dotColor: "#059669" },
        ],
        icon: (
          <svg className="w-5 h-5 text-emerald-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
            <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
            <line x1="12" y1="22.08" x2="12" y2="12" />
          </svg>
        ),
        files: [
          { name: "Transformer Architecture", meta: "3D WebGL Neural Engine", art: BRAND_FILE_ART.llm.architecture, href: "/llm-visualization" },
          { name: "Self-Attention (Q, K, V)", meta: "Multi-Head Attention", art: BRAND_FILE_ART.llm.attention, href: "/llm-visualization#attention" },
          { name: "Feed-Forward MLP", meta: "Dense Expansion & GELU", art: BRAND_FILE_ART.llm.mlp, href: "/llm-visualization#mlp" },
        ] as FolderFile[],
      },
    ]
  }, [currentLang, langPrefix])

  // Dynamic mobile responsive card width
  const [cardWidth, setCardWidth] = React.useState(350)

  React.useEffect(() => {
    const handleResize = () => {
      const w = window.innerWidth
      if (w < 420) {
        // Narrow mobile portrait: fluid width with clean side margins
        setCardWidth(Math.min(350, Math.max(295, w - 32)))
      } else if (w < 640) {
        // Standard mobile / phablet
        setCardWidth(Math.min(365, w - 40))
      } else if (w < 900) {
        // Tablet portrait
        setCardWidth(375)
      } else if (w < 1140) {
        // Tablet landscape / small desktop
        setCardWidth(395)
      } else {
        // Desktop
        setCardWidth(415)
      }
    }
    handleResize()
    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [])

  return (
    <section className="w-full space-y-6 pt-4 pb-12 sm:pb-16 lg:pb-20 selection:bg-black selection:text-white">
      {/* Primary Interactive Glass Folders Grid: 1 col on mobile, 2 cols on md+ */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-y-12 sm:gap-y-14 md:gap-y-8 md:gap-x-6 lg:gap-x-8 max-w-5xl mx-auto w-full mb-8 sm:mb-10 lg:mb-12">
        {foldersData.map((item, idx) => (
          <div
            key={item.id}
            className="w-full flex justify-center relative group"
          >
            {/* Ambient Brand Spectral Backdrop Glow */}
            <div
              className="absolute inset-0 max-w-[380px] mx-auto rounded-3xl opacity-20 blur-2xl pointer-events-none transition-opacity duration-700 group-hover:opacity-35"
              style={{
                background: `radial-gradient(circle at 50% 40%, ${item.accentColor} 0%, transparent 70%)`,
              }}
              aria-hidden="true"
            />
            <GlassFolder
              label={item.label}
              badge={item.badge}
              badgeColor={item.badgeColor}
              accentColor={item.accentColor}
              route={item.route}
              description={item.description}
              featuresTitle={item.featuresTitle}
              features={item.features}
              href={item.href}
              buttonText={item.buttonText}
              art={item.art}
              seed={item.seed}
              icon={item.icon}
              files={item.files}
              width={cardWidth}
              height={382}
              appearDelay={idx * 120}
              action="none"
              className="interactive-card"
            />
          </div>
        ))}
      </div>
    </section>
  )
}
