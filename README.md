# LLM Matrix Lab

> An interactive, 100% client-side AI tokenizer suite, multimodal codec analyzer, and 3D WebGL Transformer & neural network playground built with **Astro 5**, **React 19**, **Tailwind CSS v4**, **WebAssembly**, and **TypeScript**.

Live site: [https://llmmatrixlab.com](https://llmmatrixlab.com)

![LLM Matrix Lab Preview](public/images/home-page.png)

---

## Features

- **Text Tokenizer (`/text-tokenizer`)**: Real-time BPE/WordPiece/SentencePiece tokenization with synchronized segment-to-ID highlighting, whitespace glyph inspection, preset prompts, ChatML template builder, and token cost estimation.
- **Multi-Model Comparison (`/text-tokenizer-comparison`)**: Side-by-side token count, compression ratio, and cost comparison across OpenAI (`o200k_base`, `cl100k_base`, `p50k_base`, `r50k_base`, `gpt2`, `gpt-4o`, `gpt-4`, `gpt-3.5-turbo`) and open-weight HuggingFace tokenizers (`Llama-3`, `CodeLlama`, `Qwen 2.5`, `DeepSeek-R1`, `Phi-2`, `Gemma`, `Falcon`, `Yi`, `Whisper`).
- **Vision Tokenizer (`/image-tokenizer`)**: Image tile scaling (`512x512` OpenAI Vision high/low-res) and ViT (`16x16` / `14x14`) spatial patch grid analyzer on HTML5 Canvas.
- **Audio Tokenizer (`/audio-tokenizer`)**: In-browser acoustic analysis using the Web Audio API for Mel-spectrogram stride frames and Residual Vector Quantization (RVQ) codebook estimation.
- **Prompt Token Efficiency (`/token-efficiency`)**: Whitespace/Unicode sanitization, format comparisons (JSON vs. YAML vs. Markdown), and visual diffing.
- **3D LLM Visualizer (`/llm-visualization`)**: Interactive WebGL2 + WebAssembly (`public/native.wasm`) walkthrough of GPT-style Transformer inference—embeddings, QKV self-attention, LayerNorm, MLP, and softmax sampling.
- **CNN Convolution & Max Pooling Explorer (`/cnn`)**: Interactive 2D convolution and max-pooling sandbox with custom `3x3` kernels (Sobel, Prewitt, Laplacian, Gaussian Blur, Sharpen), padding/stride controls, and MNIST / Fashion-MNIST samples.
- **Neural Network Sandbox (`/neural-network`)**: In-browser MLP training with live network graph visualization, backpropagation inspection, loss curves, and an MNIST drawing canvas.
- **Technical Articles & i18n**: Markdown/KaTeX engineering guides in `src/content/articles/` and full localization for English (`/`), Spanish (`/es`), Portuguese (`/pt`), and Japanese (`/ja`).
- **100% Client-Side Privacy**: All tokenization, canvas rendering, audio inspection, and WebGL/WASM computation execute locally in the browser.

---

## Tech Stack

- **Framework**: [Astro 5](https://astro.build/) + [React 19](https://react.dev/) (`@astrojs/react`)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/) (`@tailwindcss/vite`) & SCSS modules
- **Tokenizers**: [`tiktoken`](https://github.com/openai/tiktoken) (WASM via `vite-plugin-wasm`), [`js-tiktoken`](https://github.com/dqbd/tiktoken), [`@xenova/transformers`](https://huggingface.co/docs/transformers.js), [`graphemer`](https://github.com/floran/graphemer)
- **3D & Math**: Custom WebGL2 renderer + Odin-compiled WebAssembly (`src/components/llm-viz/wasm/`), KaTeX (`remark-math` / `rehype-katex`)
- **Testing**: [Vitest](https://vitest.dev/) & [Astro Check](https://docs.astro.build/en/reference/cli-reference/#astro-check)

---

## Getting Started

### Prerequisites

- **Node.js** `>= 20` (18+ supported)
- **npm** `>= 9`

### Installation

```bash
git clone https://github.com/bibhupradhanofficial/token-matrix.git
cd token-matrix

npm install
cp .env.example .env   # Optional: only needed if configuring GA, HuggingFace downloads, or IndexNow

npm run dev
```

Open [http://localhost:4321](http://localhost:4321) in your browser.

---

## Available Scripts

| Command                     | Description                                                                  |
| --------------------------- | ---------------------------------------------------------------------------- |
| `npm run dev`             | Starts the Astro development server at `http://localhost:4321`             |
| `npm run build`           | Builds the static production site into `dist/`                             |
| `npm run preview`         | Previews the built `dist/` bundle locally                                  |
| `npm test`                | Runs the Vitest unit test suite                                              |
| `npm run check`           | Runs Astro & TypeScript diagnostics (`astro check`)                        |
| `npm run download-models` | Downloads/updates HuggingFace `tokenizer.json` files into `public/hf/`   |
| `npm run indexnow`        | Submits `public/sitemap.xml` URLs via IndexNow (requires `INDEXNOW_KEY`) |
| `npm run deploy`          | Builds and deploys `dist/` to Cloudflare Pages via Wrangler                |

---

## Environment Variables

See [`.env.example`](.env.example):

- `HUGGING_FACE_API_KEY` *(optional)* — Bearer token for fetching gated HuggingFace model tokenizers with `npm run download-models`.
- `PUBLIC_GA_MEASUREMENT_ID` *(optional)* — Google Analytics 4 measurement ID; analytics scripts are omitted when unset.
- `INDEXNOW_KEY` / `INDEXNOW_HOST` *(optional)* — Credentials for manual `npm run indexnow` runs.

---

## Contributing & Acknowledgements

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) and our [Code of Conduct](CODE_OF_CONDUCT.md) before opening a pull request.

This project builds on work from open-source projects including `tiktokenizer` (Tat Dat Duong), `llm-viz` (Brendan Bycroft), and `minGPT` (Andrej Karpathy). Full attributions are listed in [NOTICE](NOTICE).

---

## License

Licensed under the [MIT License](LICENSE).
