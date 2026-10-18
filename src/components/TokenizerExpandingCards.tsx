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

const tokenizerItems: CardItem[] = [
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
  },
];

export interface TokenizerExpandingCardsProps {
  className?: string;
  defaultActiveIndex?: number;
}

export function TokenizerExpandingCards({
  className,
  defaultActiveIndex = 0,
}: TokenizerExpandingCardsProps) {
  return (
    <div className="w-full">
      <ExpandingCards
        items={tokenizerItems}
        defaultActiveIndex={defaultActiveIndex}
        enableStickyScroll={true}
        scrollTrackHeight="280vh"
        className={className}
      />
    </div>
  );
}

export default TokenizerExpandingCards;
