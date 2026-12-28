# AI Policy

**LLM Matrix Lab** welcomes thoughtful contributions—including those assisted by AI coding tools—as long as every contributor takes full human ownership, verifies correctness, and respects our open-source quality standards.

This policy applies to all pull requests, issues, discussions, documentation, and technical articles contributed to this repository.

---

## Core Principle

**AI tools may assist your work, but you are the author.**  
You must understand, review, and be able to explain every line of code, documentation, or design choice you submit.

---

## Guidelines for Contributors

### 1. Disclosure
When AI tools were substantially used to generate code, tests, translations, or documentation, include a brief note in your pull request description stating:
- Which tool(s) you used (e.g., Copilot, Cursor, Claude, ChatGPT, Gemini)
- Which parts of the contribution were AI-assisted and how you reviewed or tested them

Minor autocompletion does not require disclosure.

### 2. Review & Understanding
Before opening a PR:
- Read and understand your entire diff line by line.
- Confirm you did not introduce unnecessary refactors, unused dependencies, placeholder stubs, or fabricated APIs/metrics.
- Follow existing architecture, conventions, and design tokens in [DESIGN.md](DESIGN.md).
- Be prepared to answer maintainer review questions and make requested revisions yourself.

### 3. Verification
AI-generated output is frequently plausible yet subtly wrong. You must personally verify your changes locally before submitting:
- Run `npm test`, `npm run check`, and `npm run build`.
- Visually test affected pages in a real browser across desktop and mobile viewports when changing UI, canvas, or WebGL behavior.
- Verify any mathematical formulas, tokenizer claims, model pricing, or SEO/structured-data claims against authoritative sources.

### 4. Licensing, Attribution & Privacy
- **MIT compatibility:** You are responsible for ensuring submitted code and assets do not infringe third-party copyrights or licenses. Preserve existing attributions in [NOTICE](NOTICE).
- **No secrets or private data:** Never paste `.env` files, API keys, credentials, or private user information into AI tools or commit them to this repository.
- **Client-side privacy principle:** Do not introduce code that silently sends user prompts, images, audio, or analytics to external AI services without prior maintainer approval and clear user disclosure.

### 5. Issues, PRs & Community Communication
- Do **not** submit automated, spammy, or unverified bulk AI-generated issues, pull requests, or review comments.
- Keep proposals, discussions, and issue comments concise, genuine, and grounded in what you actually inspected in the repository.

### 6. Educational Content & Translations
- Technical articles under `src/content/articles/` and localized copy under `src/i18n/` or `src/pages/{es,pt,ja}/` must be carefully proofread by a human for mathematical accuracy, clarity, and natural phrasing.
- Never submit raw, unreviewed machine-translated dumps or unverified AI-written articles.

---

## Enforcement

Maintainers may request revisions, ask clarifying questions, or close pull requests and issues that:
- Contain unverified, broken, or low-effort AI-generated output
- Misrepresent how the code was written or tested
- Violate this policy or our [Code of Conduct](CODE_OF_CONDUCT.md)

Repeated or abusive violations may result in restricted participation in the repository.

---

## Related Documents

- [CONTRIBUTING.md](CONTRIBUTING.md) — Development setup, checks, and PR workflow
- [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) — Community behavior standards
- [SECURITY.md](SECURITY.md) — Responsible vulnerability reporting
- [LICENSE](LICENSE) & [NOTICE](NOTICE) — Licensing and third-party attributions

If you have questions about this policy, contact the maintainer at **contact@llmmatrixlab.com**.
