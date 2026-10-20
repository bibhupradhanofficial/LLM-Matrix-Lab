"use client";

import * as React from "react";
import {
  Binary,
  Columns2,
  Scan,
  AudioWaveform,
  Sparkles,
} from "lucide-react";
import { ExpandingCards, type CardItem } from "@/components/ui/expanding-cards";

export type TokenizerLang = "en" | "es" | "ja" | "pt";

const tokenizerItemsMap: Record<TokenizerLang, CardItem[]> = {
  en: [
    {
      id: "text-tokenizer",
      title: "Text Tokenizer",
      routeLabel: "Route: /text-tokenizer",
      badge: "BPE Engine",
      description:
        "Explore single model Byte-Pair Encoding (BPE), live token segmentation, whitespace visibility toggles, and chat message template builders across OpenAI, Llama 3, DeepSeek, and Qwen models.",
      icon: <Binary className="h-6 w-6" />,
      linkHref: "/text-tokenizer",
      accentColor: "bg-purple-50 text-purple-600 border-purple-200",
      gradientClass:
        "bg-gradient-to-br from-white via-purple-50/20 to-[#faf9fe]",
      glowClass: "bg-purple-200/50",
      tags: [
        "OpenAI Tiktoken",
        "Meta Llama 3.2",
        "DeepSeek R1",
        "Qwen 2.5",
        "BPE Vocabulary",
      ],
      launchButtonText: "Launch Text Tokenizer",
    },
    {
      id: "tokenizer-comparison",
      title: "Tokenizer Comparison",
      routeLabel: "Route: /text-tokenizer-comparison",
      badge: "Benchmark Suite",
      description:
        "Compare token efficiency, character-to-token ratios, and estimated API costs side by side across up to 6 AI models simultaneously with live prompt editing.",
      icon: <Columns2 className="h-6 w-6" />,
      linkHref: "/text-tokenizer-comparison",
      accentColor: "bg-emerald-50 text-emerald-600 border-emerald-200",
      gradientClass:
        "bg-gradient-to-br from-white via-emerald-50/20 to-[#f9fefb]",
      glowClass: "bg-emerald-200/50",
      tags: [
        "Side by Side Diffs",
        "Live Cost Estimator",
        "Char-to-Token Ratio",
        "Multi-Model Benchmarks",
      ],
      launchButtonText: "Launch Tokenizer Comparison",
    },
    {
      id: "image-tokenizer",
      title: "Image Tokenizer",
      routeLabel: "Route: /image-tokenizer",
      badge: "Vision Matrix",
      description:
        "Upload or paste images to visualize how vision models tokenize images into OpenAI 512x512 tile grids and ViT 16x16 / 14x14 spatial patch canvas overlays.",
      icon: <Scan className="h-6 w-6" />,
      linkHref: "/image-tokenizer",
      accentColor: "bg-blue-50 text-blue-600 border-blue-200",
      gradientClass:
        "bg-gradient-to-br from-white via-blue-50/20 to-[#f9fbfe]",
      glowClass: "bg-blue-200/50",
      tags: [
        "OpenAI 512x512 Tiles",
        "ViT 16x16 Patches",
        "Spatial Patch Overlays",
        "Vision Cost Breakdown",
      ],
      launchButtonText: "Launch Image Tokenizer",
    },
    {
      id: "audio-tokenizer",
      title: "Audio Tokenizer",
      routeLabel: "Route: /audio-tokenizer",
      badge: "New Multimodal",
      description:
        "Upload or record audio to explore acoustic frame tokenization, 50Hz Mel-spectrogram strides, and multi-codebook Residual Vector Quantization (RVQ) across OpenAI Whisper, GPT-4o Audio, Meta EnCodec, Wav2Vec 2.0, Descript DAC, and Google Gemini.",
      icon: <AudioWaveform className="h-6 w-6" />,
      linkHref: "/audio-tokenizer",
      accentColor: "bg-amber-50 text-amber-600 border-amber-200",
      gradientClass:
        "bg-gradient-to-br from-white via-amber-50/20 to-[#fefcf9]",
      glowClass: "bg-amber-200/50",
      tags: [
        "OpenAI Whisper (50Hz)",
        "GPT-4o Audio (25Hz)",
        "Meta EnCodec (8 RVQ)",
        "Descript DAC (9 RVQ)",
      ],
      launchButtonText: "Launch Audio Tokenizer",
    },
    {
      id: "token-efficiency",
      title: "Token Efficiency Assistant",
      routeLabel: "Route: /token-efficiency",
      badge: "Optimization Suite",
      description:
        "Analyze prompt text for token waste, trim redundant whitespace and smart quotes, compare data format efficiency across JSON, YAML, Markdown, and XML, and inspect side-by-side visual diffs with calculated token savings.",
      icon: <Sparkles className="h-6 w-6" />,
      linkHref: "/token-efficiency",
      accentColor: "bg-rose-50 text-rose-600 border-rose-200",
      gradientClass:
        "bg-gradient-to-br from-white via-rose-50/20 to-[#fef9fa]",
      glowClass: "bg-rose-200/50",
      tags: [
        "Automatic Prompt Cleaner",
        "Structured Data Formatter",
        "Live Token Diff Viewer",
        "Cost & Savings Calculator",
      ],
      launchButtonText: "Launch Token Efficiency Assistant",
    },
  ],
  es: [
    {
      id: "text-tokenizer",
      title: "Tokenizador de Texto",
      routeLabel: "Ruta: /es/text-tokenizer",
      badge: "Motor BPE",
      description:
        "Explora Byte-Pair Encoding (BPE) de un solo modelo, segmentación de tokens en vivo, visualización de espacios en blanco y generador de plantillas de chat en modelos OpenAI, Llama 3, DeepSeek y Qwen.",
      icon: <Binary className="h-6 w-6" />,
      linkHref: "/es/text-tokenizer",
      accentColor: "bg-purple-50 text-purple-600 border-purple-200",
      gradientClass:
        "bg-gradient-to-br from-white via-purple-50/20 to-[#faf9fe]",
      glowClass: "bg-purple-200/50",
      tags: [
        "OpenAI Tiktoken",
        "Meta Llama 3.2",
        "DeepSeek R1",
        "Qwen 2.5",
        "Vocabulario BPE",
      ],
      launchButtonText: "Abrir Tokenizador de Texto",
    },
    {
      id: "tokenizer-comparison",
      title: "Comparación de Tokenizadores",
      routeLabel: "Ruta: /es/text-tokenizer-comparison",
      badge: "Suite de Benchmark",
      description:
        "Compara la eficiencia de tokens, la relación de caracteres por token y los costos estimados de API en paralelo en hasta 6 modelos de IA simultáneamente con edición de prompts en vivo.",
      icon: <Columns2 className="h-6 w-6" />,
      linkHref: "/es/text-tokenizer-comparison",
      accentColor: "bg-emerald-50 text-emerald-600 border-emerald-200",
      gradientClass:
        "bg-gradient-to-br from-white via-emerald-50/20 to-[#f9fefb]",
      glowClass: "bg-emerald-200/50",
      tags: [
        "Diferencias en Paralelo",
        "Estimador de Costos",
        "Ratio Caracteres/Token",
        "Benchmarks Multi-Modelo",
      ],
      launchButtonText: "Abrir Comparación de Tokenizadores",
    },
    {
      id: "image-tokenizer",
      title: "Tokenizador de Imágenes",
      routeLabel: "Ruta: /es/image-tokenizer",
      badge: "Matriz de Visión",
      description:
        "Sube o pega imágenes para visualizar cómo los modelos de visión tokenizan imágenes en cuadrículas de mosaicos de 512x512 de OpenAI y parches espaciales de 16x16 / 14x14 en ViT.",
      icon: <Scan className="h-6 w-6" />,
      linkHref: "/es/image-tokenizer",
      accentColor: "bg-blue-50 text-blue-600 border-blue-200",
      gradientClass:
        "bg-gradient-to-br from-white via-blue-50/20 to-[#f9fbfe]",
      glowClass: "bg-blue-200/50",
      tags: [
        "Mosaicos OpenAI 512x512",
        "Parches ViT 16x16",
        "Superposiciones Espaciales",
        "Desglose de Costos de Visión",
      ],
      launchButtonText: "Abrir Tokenizador de Imágenes",
    },
    {
      id: "audio-tokenizer",
      title: "Tokenizador de Audio",
      routeLabel: "Ruta: /es/audio-tokenizer",
      badge: "Nuevo Multimodal",
      description:
        "Sube o graba audio para explorar la tokenización de tramas acústicas, pasos de espectrograma Mel a 50Hz y cuantización vectorial residual (RVQ) multi-código en OpenAI Whisper, GPT-4o Audio, Meta EnCodec, Wav2Vec 2.0, Descript DAC y Google Gemini.",
      icon: <AudioWaveform className="h-6 w-6" />,
      linkHref: "/es/audio-tokenizer",
      accentColor: "bg-amber-50 text-amber-600 border-amber-200",
      gradientClass:
        "bg-gradient-to-br from-white via-amber-50/20 to-[#fefcf9]",
      glowClass: "bg-amber-200/50",
      tags: [
        "OpenAI Whisper (50Hz)",
        "GPT-4o Audio (25Hz)",
        "Meta EnCodec (8 RVQ)",
        "Descript DAC (9 RVQ)",
      ],
      launchButtonText: "Abrir Tokenizador de Audio",
    },
    {
      id: "token-efficiency",
      title: "Asistente de Eficiencia de Tokens",
      routeLabel: "Ruta: /es/token-efficiency",
      badge: "Suite de Optimización",
      description:
        "Analiza el texto de prompts para detectar desperdicio de tokens, elimina espacios redundantes y comillas tipográficas, compara la eficiencia de formatos de datos (JSON, YAML, Markdown, XML) e inspecciona diferencias visuales en paralelo con ahorros calculados.",
      icon: <Sparkles className="h-6 w-6" />,
      linkHref: "/es/token-efficiency",
      accentColor: "bg-rose-50 text-rose-600 border-rose-200",
      gradientClass:
        "bg-gradient-to-br from-white via-rose-50/20 to-[#fef9fa]",
      glowClass: "bg-rose-200/50",
      tags: [
        "Limpiador de Prompts",
        "Formateador de Datos",
        "Visor de Diferencias en Vivo",
        "Calculadora de Ahorro",
      ],
      launchButtonText: "Abrir Asistente de Eficiencia",
    },
  ],
  ja: [
    {
      id: "text-tokenizer",
      title: "テキスト トークナイザー",
      routeLabel: "ルート: /ja/text-tokenizer",
      badge: "BPE エンジン",
      description:
        "OpenAI、Llama 3、DeepSeek、Qwen モデルにおける単一モデルの Byte-Pair Encoding (BPE)、リアルタイム トークン分割、空白の可視化、チャット テンプレート ビルダーを探索。",
      icon: <Binary className="h-6 w-6" />,
      linkHref: "/ja/text-tokenizer",
      accentColor: "bg-purple-50 text-purple-600 border-purple-200",
      gradientClass:
        "bg-gradient-to-br from-white via-purple-50/20 to-[#faf9fe]",
      glowClass: "bg-purple-200/50",
      tags: [
        "OpenAI Tiktoken",
        "Meta Llama 3.2",
        "DeepSeek R1",
        "Qwen 2.5",
        "BPE 語彙",
      ],
      launchButtonText: "テキスト トークナイザーを起動",
    },
    {
      id: "tokenizer-comparison",
      title: "トークナイザー比較",
      routeLabel: "ルート: /ja/text-tokenizer-comparison",
      badge: "ベンチマーク スイート",
      description:
        "最大6つのAIモデルでトークン効率、文字/トークン比率、推定APIコストを並べて比較。リアルタイムのプロンプト編集に対応。",
      icon: <Columns2 className="h-6 w-6" />,
      linkHref: "/ja/text-tokenizer-comparison",
      accentColor: "bg-emerald-50 text-emerald-600 border-emerald-200",
      gradientClass:
        "bg-gradient-to-br from-white via-emerald-50/20 to-[#f9fefb]",
      glowClass: "bg-emerald-200/50",
      tags: [
        "並列差分表示",
        "リアルタイム コスト試算",
        "文字/トークン比率",
        "マルチモデル ベンチマーク",
      ],
      launchButtonText: "トークナイザー比較を起動",
    },
    {
      id: "image-tokenizer",
      title: "画像トークナイザー",
      routeLabel: "ルート: /ja/image-tokenizer",
      badge: "ビジョン マトリックス",
      description:
        "画像をアップロードまたは貼り付けて、OpenAI 512x512 タイル グリッドや ViT 16x16 / 14x14 空間パッチ オーバーレイへの分割をインタラクティブに視覚化。",
      icon: <Scan className="h-6 w-6" />,
      linkHref: "/ja/image-tokenizer",
      accentColor: "bg-blue-50 text-blue-600 border-blue-200",
      gradientClass:
        "bg-gradient-to-br from-white via-blue-50/20 to-[#f9fbfe]",
      glowClass: "bg-blue-200/50",
      tags: [
        "OpenAI 512x512 タイル",
        "ViT 16x16 パッチ",
        "空間パッチ オーバーレイ",
        "ビジョン コスト内訳",
      ],
      launchButtonText: "画像トークナイザーを起動",
    },
    {
      id: "audio-tokenizer",
      title: "音声トークナイザー",
      routeLabel: "ルート: /ja/audio-tokenizer",
      badge: "マルチモーダル",
      description:
        "音声をアップロードまたは録音して、音響フレーム トークン化、50Hz Mel スペクトログラム ストライド、残差ベクトル量子化（RVQ）コードブックを OpenAI Whisper、GPT-4o Audio、Meta EnCodec、Google Gemini などで探索。",
      icon: <AudioWaveform className="h-6 w-6" />,
      linkHref: "/ja/audio-tokenizer",
      accentColor: "bg-amber-50 text-amber-600 border-amber-200",
      gradientClass:
        "bg-gradient-to-br from-white via-amber-50/20 to-[#fefcf9]",
      glowClass: "bg-amber-200/50",
      tags: [
        "OpenAI Whisper (50Hz)",
        "GPT-4o Audio (25Hz)",
        "Meta EnCodec (8 RVQ)",
        "Descript DAC (9 RVQ)",
      ],
      launchButtonText: "音声トークナイザーを起動",
    },
    {
      id: "token-efficiency",
      title: "トークン効率化アシスタント",
      routeLabel: "ルート: /ja/token-efficiency",
      badge: "最適化スイート",
      description:
        "プロンプト テキストのトークン浪費を分析し、余分な空白や引用符を整理。JSON、YAML、Markdown、XML のデータ形式効率を比較し、節約トークン数を計算した視覚的な並列差分を確認。",
      icon: <Sparkles className="h-6 w-6" />,
      linkHref: "/ja/token-efficiency",
      accentColor: "bg-rose-50 text-rose-600 border-rose-200",
      gradientClass:
        "bg-gradient-to-br from-white via-rose-50/20 to-[#fef9fa]",
      glowClass: "bg-rose-200/50",
      tags: [
        "自動プロンプト クリーナー",
        "構造化データ フォーマッター",
        "リアルタイム トークン差分",
        "コスト＆節約計算機",
      ],
      launchButtonText: "効率化アシスタントを起動",
    },
  ],
  pt: [
    {
      id: "text-tokenizer",
      title: "Tokenizador de Texto",
      routeLabel: "Rota: /pt/text-tokenizer",
      badge: "Motor BPE",
      description:
        "Explore Byte-Pair Encoding (BPE) de modelo único, segmentação de tokens em tempo real, alternância de visibilidade de espaços em branco e construtor de modelos de chat nos modelos OpenAI, Llama 3, DeepSeek e Qwen.",
      icon: <Binary className="h-6 w-6" />,
      linkHref: "/pt/text-tokenizer",
      accentColor: "bg-purple-50 text-purple-600 border-purple-200",
      gradientClass:
        "bg-gradient-to-br from-white via-purple-50/20 to-[#faf9fe]",
      glowClass: "bg-purple-200/50",
      tags: [
        "OpenAI Tiktoken",
        "Meta Llama 3.2",
        "DeepSeek R1",
        "Qwen 2.5",
        "Vocabulário BPE",
      ],
      launchButtonText: "Abrir Tokenizador de Texto",
    },
    {
      id: "tokenizer-comparison",
      title: "Comparação de Tokenizadores",
      routeLabel: "Rota: /pt/text-tokenizer-comparison",
      badge: "Suite de Benchmark",
      description:
        "Compare a eficiência de tokens, proporção caractere-por-token e custos estimados de API lado a lado em até 6 modelos de IA simultaneamente com edição de prompt em tempo real.",
      icon: <Columns2 className="h-6 w-6" />,
      linkHref: "/pt/text-tokenizer-comparison",
      accentColor: "bg-emerald-50 text-emerald-600 border-emerald-200",
      gradientClass:
        "bg-gradient-to-br from-white via-emerald-50/20 to-[#f9fefb]",
      glowClass: "bg-emerald-200/50",
      tags: [
        "Diferenças Lado a Lado",
        "Estimador de Custos",
        "Taxa Caracteres/Token",
        "Benchmarks Multimodelo",
      ],
      launchButtonText: "Abrir Comparação de Tokenizadores",
    },
    {
      id: "image-tokenizer",
      title: "Tokenizador de Imagens",
      routeLabel: "Rota: /pt/image-tokenizer",
      badge: "Matriz de Visão",
      description:
        "Faça upload ou cole imagens para visualizar como os modelos de visão tokenizam imagens em grades de blocos de 512x512 da OpenAI e sobreposições espaciais de 16x16 / 14x14 em ViT.",
      icon: <Scan className="h-6 w-6" />,
      linkHref: "/pt/image-tokenizer",
      accentColor: "bg-blue-50 text-blue-600 border-blue-200",
      gradientClass:
        "bg-gradient-to-br from-white via-blue-50/20 to-[#f9fbfe]",
      glowClass: "bg-blue-200/50",
      tags: [
        "Blocos OpenAI 512x512",
        "Patches ViT 16x16",
        "Sobreposições Espaciais",
        "Detalhamento de Custo de Visão",
      ],
      launchButtonText: "Abrir Tokenizador de Imagens",
    },
    {
      id: "audio-tokenizer",
      title: "Tokenizador de Áudio",
      routeLabel: "Rota: /pt/audio-tokenizer",
      badge: "Novo Multimodal",
      description:
        "Faça upload ou grave áudio para explorar a tokenização de quadros acústicos, passadas de espectrograma Mel de 50Hz e quantização vetorial residual (RVQ) multicódigo no OpenAI Whisper, GPT-4o Audio, Meta EnCodec, Descript DAC e Google Gemini.",
      icon: <AudioWaveform className="h-6 w-6" />,
      linkHref: "/pt/audio-tokenizer",
      accentColor: "bg-amber-50 text-amber-600 border-amber-200",
      gradientClass:
        "bg-gradient-to-br from-white via-amber-50/20 to-[#fefcf9]",
      glowClass: "bg-amber-200/50",
      tags: [
        "OpenAI Whisper (50Hz)",
        "GPT-4o Audio (25Hz)",
        "Meta EnCodec (8 RVQ)",
        "Descript DAC (9 RVQ)",
      ],
      launchButtonText: "Abrir Tokenizador de Áudio",
    },
    {
      id: "token-efficiency",
      title: "Assistente de Eficiência de Tokens",
      routeLabel: "Rota: /pt/token-efficiency",
      badge: "Suite de Otimização",
      description:
        "Analise o texto do prompt para identificar desperdício de tokens, remova espaços redundantes e aspas inteligentes, compare a eficiência de formatos de dados entre JSON, YAML, Markdown e XML, e inspecione diferenças visuais com economia calculada.",
      icon: <Sparkles className="h-6 w-6" />,
      linkHref: "/pt/token-efficiency",
      accentColor: "bg-rose-50 text-rose-600 border-rose-200",
      gradientClass:
        "bg-gradient-to-br from-white via-rose-50/20 to-[#fef9fa]",
      glowClass: "bg-rose-200/50",
      tags: [
        "Limpador de Prompt",
        "Formatador de Dados",
        "Visualizador de Diferenças",
        "Calculadora de Economia",
      ],
      launchButtonText: "Abrir Assistente de Eficiência",
    },
  ],
};

export interface TokenizerExpandingCardsProps {
  className?: string;
  defaultActiveIndex?: number;
  lang?: TokenizerLang;
}

export function TokenizerExpandingCards({
  className,
  defaultActiveIndex = 0,
  lang = "en",
}: TokenizerExpandingCardsProps) {
  const items = tokenizerItemsMap[lang] || tokenizerItemsMap.en;

  return (
    <div className="w-full">
      <ExpandingCards
        items={items}
        defaultActiveIndex={defaultActiveIndex}
        enableStickyScroll={true}
        scrollTrackHeight="280vh"
        className={className}
      />
    </div>
  );
}

export default TokenizerExpandingCards;
