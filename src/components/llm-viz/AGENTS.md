# 3D LLM Transformer Visualizer (llm-viz)

## Overview

Interactive 3D animated walkthrough and layer visualization for Transformer models (GPT architecture). Renders attention matrices, MLP feed forward projections, softmax activations, and weight tensors in real time on an HTML5 WebGL canvas with custom shaders and WebAssembly acceleration.

## Key files

| File | Owns |
|---|---|
| [GptModel.ts](./GptModel.ts) | Model state orchestration and tensor forward pass tracking |
| [GptModelLayout.ts](./GptModelLayout.ts) | 3D spatial positioning and block dimensions for tensor cubes |
| [GptModelWasm.ts](./GptModelWasm.ts) | WebAssembly runtime loader and bindings for native.wasm |
| [LayerView.tsx](./LayerView.tsx) | Primary React viewport for WebGL canvas and layer hierarchy |
| [Camera.ts](./Camera.ts) | 3D orbit camera controls, projection matrices, and lerp transitions |
| [Commentary.tsx](./Commentary.tsx) | Synchronized educational walkthrough narration panel |

## Commands

Tested via root vitest test suite: `npm test`.

## Conventions

- Keep 3D matrix math optimized: avoid allocating temporary vectors and matrices inside the render loop.
- Shaders compile through Program.ts with WebGL 2 fallback handling.
- Scoped styling uses SCSS modules alongside React components.

## Gotchas

- native.wasm must be loaded before running heavy tensor layout passes.
- Canvas event surface coordinates account for device pixel ratio and parent resizer splits.

_Drafted by /audit from the repo, worth a quick human pass. Edit freely: once a line stops matching this draft, later runs treat it as curated and will flag rather than overwrite it._
