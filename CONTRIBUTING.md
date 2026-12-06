# Contributing to LLM Matrix Lab

Thank you for your interest in contributing to **LLM Matrix Lab**!

## Development Setup

1. **Fork & clone** the repository:
   ```bash
   git clone https://github.com/bibhupradhanofficial/token-matrix.git
   cd token-matrix
   ```
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Start the dev server**:
   ```bash
   npm run dev
   ```
   The site runs at [http://localhost:4321](http://localhost:4321).

## Project Structure

- `src/pages/` — Astro pages (default English `/` plus `/es`, `/pt`, `/ja` localized routes)
- `src/components/` — Astro & React components (including `llm-viz/`, `cnn/`, `neural-network/`, and `guides/`)
- `src/models/` — Tokenizer factory and model registry (`o200k_base`, `cl100k_base`, HuggingFace models)
- `src/scripts/` — Client-side workbench controllers and CLI utilities (`download.ts`, `indexnow.ts`)
- `src/i18n/` — Localization strings and route helpers (`en.ts`, `es.ts`, `pt.ts`, `ja.ts`, `ui.ts`)
- `src/content/articles/` — Markdown + KaTeX technical articles
- `public/hf/` — Pre-bundled HuggingFace tokenizer configs
- `public/native.wasm` — Pre-built WebAssembly binary for the 3D LLM visualizer
- `tests/` — Vitest unit tests

## Quality Checks

Before opening a pull request, please run:

```bash
npm test          # Vitest test suite
npm run check     # Astro & TypeScript diagnostics
npm run build     # Verify production static build
```

## Guidelines

- **Localization parity**: When adding or changing user-facing pages or UI strings, update the English source and keep `es`, `pt`, and `ja` translations/routes aligned (or note missing translations in your PR).
- **WASM changes**: `public/native.wasm` is committed so contributors do not need the Odin compiler installed. If you modify `.odin` files under `src/components/llm-viz/wasm/`, rebuild `public/native.wasm` using `src/components/llm-viz/wasm/build.sh` and mention it in your PR.
- **No secrets**: Never commit `.env` files, API keys, or personal credentials.
- **Keep changes focused**: Write unit tests in `tests/` for new utility logic, tokenizer rules, or route/i18n changes.

## Pull Request Process

1. Create a feature branch from `main` (e.g., `feat/add-model-tokenizer` or `fix/mobile-tabs`).
2. Commit clear, scoped changes.
3. Fill out the PR template and link any related issues.
