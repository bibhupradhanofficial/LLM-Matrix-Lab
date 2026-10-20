## Stack

- **Language / Runtime**: TypeScript, Node
- **Framework**: Astro 5 (with React islands via @astrojs/react)
- **Key dependencies**: Tailwind CSS v4, Tiktoken WASM, @xenova/transformers, Lucide
- **Package manager**: npm

## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- Supporting multiple languages: https://docs.astro.build/en/guides/internationalization/

## Architecture & Design

- Design system: build all UI to `DESIGN.md` (art direction and the Vercel-inspired product bar); token values live in CSS.
- Build approach: Tracer Bullet

## Context files

- [src/components/llm-viz/AGENTS.md](src/components/llm-viz/AGENTS.md): 3D LLM Transformer WebGL visualizer and neural layout engine


