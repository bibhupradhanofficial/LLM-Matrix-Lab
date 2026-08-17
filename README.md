# LLM Matrix Lab — Multi-Model AI Tokenizer & 3D LLM Playground

> A high-performance, interactive multi-model AI tokenizer playground, prompt analyzer, and 3D LLM Transformer visualizer built with **Astro 5**, **Tailwind CSS v4**, and **Pure TypeScript**.

---

## ✨ Features

- ⚡ **Zero Runtime Framework Overhead**: Native TypeScript client architecture with sub-millisecond debounced tokenization.
- 🎨 **DESIGN.md Theme Tokens**: Inspired by Vercel's clean aesthetic with deep dark mode hierarchy, dynamic token segment color matrices (`.token-c-0` through `.token-c-15`), and smooth ambient mesh animations.
- 🤖 **Comprehensive Model Support**:
  - **OpenAI Encodings & Models**: `cl100k_base`, `o200k_base`, `p50k_base`, `r50k_base`, `gpt2`, `gpt-4o`, `gpt-4`, `gpt-3.5-turbo`.
  - **Open-Source HuggingFace Models**: `Llama-3`, `CodeLlama`, `Qwen 2.5`, `DeepSeek R1`, `Phi-2`, `Gemma`, `Falcon`, `Yi`, `Whisper`.
- 🔗 **Synchronized Segment Highlighting**: Hovering over any text segment simultaneously highlights its corresponding numeric token chip.
- 💬 **Chat Template Builder**: Interactive turn-based conversation editor (System, User, Assistant) with real-time token calculation per role.
- 👁️ **Whitespace & Symbol Inspection**: Checkbox toggle translating space and newline characters into visible glyphs (`⋅` and `↵`).
- 📋 **Preset Prompts & Copy Actions**: Built-in prompts for Code, JSON, Markdown, and Multilingual text with one-click token ID clipboard export.

---

## 🛠️ Tech Stack

- **Framework**: [Astro 5](https://astro.build/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/) (`@tailwindcss/vite`)
- **Tokenizer Engine**:
  - [`tiktoken`](https://github.com/openai/tiktoken) (Rust/WASM via `vite-plugin-wasm`)
  - [`@xenova/transformers`](https://huggingface.co/docs/transformers.js) (HuggingFace tokenizers)
  - [`graphemer`](https://github.com/floran/graphemer) (Grapheme-accurate byte splitting)
- **Icons & Fonts**: [Lucide Icons](https://lucide.dev/), Geist & Geist Mono

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18.x or higher
- npm 9.x or higher

### Installation

```bash
# Clone the repository
git clone https://github.com/your-username/llm-matrix-lab.git
cd llm-matrix-lab

# Install dependencies
npm install

# Run the development server
npm run dev
```

Open [http://localhost:4321](http://localhost:4321) in your browser to launch LLM Matrix Lab.

---

## 📜 Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Starts the Astro development server at `http://localhost:4321` |
| `npm run build` | Builds the static production site to `dist/` |
| `npm run preview` | Previews the production build locally |
| `npm run check` | Runs Astro and TypeScript diagnostic type checks |
| `npm run download-models` | Downloads local HuggingFace tokenizer JSON definitions |

---

## 📄 License

Distributed under the MIT License. See [`LICENSE`](./LICENSE) for details.
