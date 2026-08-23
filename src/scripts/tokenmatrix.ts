import { createTokenizer, type Tokenizer, type TokenizerResult } from "~/models/tokenizer";
import {
  isValidOption,
  type AllOptions,
} from "~/models";
import { decodePermalinkState, encodePermalinkState, showToast } from "~/utils/permalink";
import {
  generateTiktokenPythonSnippet,
  generateTransformersPythonSnippet,
  generateJavaScriptSnippet,
  generateLangChainSnippet,
  generateLlamaIndexSnippet,
} from "~/utils/code-generator";
import { exportTokenizationJSON, exportTokenizationCSV } from "~/utils/exporter";

interface ChatMessage {
  id: string;
  role: "system" | "user" | "assistant" | "system-name";
  name: string;
  content: string;
}

const SAMPLES = {
  code: `import asyncio
from typing import Dict, Any, List

class TokenStreamer:
    """Async worker for high-throughput LLM token processing and retry handling."""
    def __init__(self, model_name: str = "gpt-4o", max_retries: int = 3):
        self.model_name = model_name
        self.max_retries = max_retries

    async def process_batch(self, inputs: List[str]) -> Dict[str, Any]:
        for attempt in range(self.max_retries):
            try:
                # Simulate BPE tokenization stream execution
                tokens = sum(len(inp.split()) for inp in inputs)
                return {"status": "success", "tokens": tokens, "attempt": attempt + 1}
            except Exception as exc:
                if attempt == self.max_retries - 1:
                    raise RuntimeError(f"Processing failed after {self.max_retries} attempts: {exc}")
                await asyncio.sleep(2 ** attempt)`,
  json: `{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "title": "LLMModelConfig",
  "type": "object",
  "properties": {
    "model": { "type": "string", "default": "gpt-4o" },
    "temperature": { "type": "number", "minimum": 0.0, "maximum": 2.0, "default": 0.7 },
    "max_tokens": { "type": "integer", "default": 4096 },
    "response_format": {
      "type": "object",
      "properties": { "type": { "type": "string", "enum": ["text", "json_object"] } },
      "required": ["type"]
    }
  },
  "required": ["model", "temperature", "max_tokens"]
}`,
  markdown: `# SYSTEM PROMPT: Senior AI Architect & Compiler Engineer

You are **LLM Matrix Lab AI**, an interactive multi-model AI developer workbench, 3D LLM Transformer visualizer, and model performance analyst.

## Core Directives
1. **Multimodal & Architecture Insight**: Analyze BPE subword boundaries, vision patch grids, audio codecs, and 3D WebGL Transformer neural layers.
2. **Multi-Model Parity**: Compare token efficiency, context budget, and cost overhead across OpenAI \`gpt-4o\`, Llama 3, DeepSeek R1, and Qwen 2.5.
3. **Structured Outputs**: Respond using clean GitHub-flavored Markdown tables, math formulations, and code snippets.

> *Note: Always account for UTF-8 multi-byte characters, attention weights, and special control tokens \`<|endoftext|>\`.*`,
  multilingual: `Hello World! 🌍 (English)
こんにちは世界！ 🌍 (Japanese)
مرحباً بالعالم! 🌍 (Arabic)
Hallo Welt! 🌍 (German)
Bonjour le monde! 🌍 (French)
¡Hola Mundo! 🌍 (Spanish)
Equation: E = mc² ± ∫₀^∞ e^(-x²) dx = √π/2 ⚡`
};

class TokenMatrixApp {
  private currentModel: AllOptions = "gpt-4o";
  private currentMode: "raw" | "chat" = "raw";
  private currentView: "home" | "compare" = "home";
  private compareModels: AllOptions[] = ["gpt-4o", "deepseek-ai/DeepSeek-R1", "google/gemma-7b"];
  private compareTargetIndex: number | null = null;

  private rawText: string = "Welcome to LLM Matrix Lab: Multi-Model Tokenizer, Neural Network, & 3D LLM Visualization!";
  private chatMessages: ChatMessage[] = [
    { id: "1", role: "system", name: "", content: "You are a helpful assistant" },
    { id: "2", role: "user", name: "", content: "Hello! What is LLM Matrix Lab?" }
  ];
  private showWhitespace: boolean = false;
  private currentTokenizer: Tokenizer | null = null;
  private currentResult: TokenizerResult | null = null;
  private isTokenizerLoading: boolean = false;
  private debounceTimer: any = null;
  private activeCodeTab: "tiktoken" | "transformers" | "javascript" | "langchain" | "llamaindex" = "tiktoken";

  constructor() {
    this.initDOM();
    this.initInitialState();
    this.attachEventListeners();
    this.loadModel(this.currentModel);
  }

  private initDOM() { }

  private get rawTextInput(): HTMLTextAreaElement | null {
    return document.getElementById("raw-text-input") as HTMLTextAreaElement | null;
  }
  private get compareTextInput(): HTMLTextAreaElement | null {
    return document.getElementById("compare-text-input") as HTMLTextAreaElement | null;
  }
  private get tokenSegmentsDisplay(): HTMLElement | null {
    return document.getElementById("token-segments-display");
  }
  private get tokenIdsDisplay(): HTMLElement | null {
    return document.getElementById("token-ids-display");
  }
  private get activeHoverInfo(): HTMLElement | null {
    return document.getElementById("active-hover-info");
  }
  private get statTokenCount(): HTMLElement | null {
    return document.getElementById("stat-token-count");
  }
  private get statCharCount(): HTMLElement | null {
    return document.getElementById("stat-char-count");
  }
  private get statWordCount(): HTMLElement | null {
    return document.getElementById("stat-word-count");
  }
  private get statByteCount(): HTMLElement | null {
    return document.getElementById("stat-byte-count");
  }
  private get currentModelDisplay(): HTMLElement | null {
    return document.getElementById("current-model-display");
  }
  private get headerModelName(): HTMLElement | null {
    return document.getElementById("header-model-name");
  }
  private get tokenizerLoadingIndicator(): HTMLElement | null {
    return document.getElementById("tokenizer-loading-indicator");
  }
  private get modelModal(): HTMLElement | null {
    return document.getElementById("model-modal");
  }
  private get modelModalBackdrop(): HTMLElement | null {
    return document.getElementById("model-modal-backdrop");
  }
  private get modelSearchInput(): HTMLInputElement | null {
    return document.getElementById("model-search-input") as HTMLInputElement | null;
  }
  private get chatInputContainer(): HTMLElement | null {
    return document.getElementById("chat-input-container");
  }
  private get rawInputContainer(): HTMLElement | null {
    return document.getElementById("raw-input-container");
  }
  private get chatMessagesList(): HTMLElement | null {
    return document.getElementById("chat-messages-list");
  }
  private get tabRawBtn(): HTMLElement | null {
    return document.getElementById("tab-raw");
  }
  private get tabChatBtn(): HTMLElement | null {
    return document.getElementById("tab-chat");
  }
  private get homeView(): HTMLElement | null {
    return document.getElementById("home-view");
  }
  private get compareView(): HTMLElement | null {
    return document.getElementById("compare-view");
  }

  private initInitialState() {
    const pathname = window.location.pathname;
    if (pathname.startsWith("/text-tokenizer-comparison")) {
      this.currentView = "compare";
    } else {
      this.currentView = "home";
    }

    const params = new URLSearchParams(window.location.search);
    const modelParam = params.get("model");
    if (modelParam && isValidOption(modelParam)) {
      this.currentModel = modelParam;
    }

    // Decode shareable permalink state if present in URL
    const decodedPermalink = decodePermalinkState();
    if (decodedPermalink) {
      if (decodedPermalink.model && isValidOption(decodedPermalink.model)) {
        this.currentModel = decodedPermalink.model as AllOptions;
      }
      if (decodedPermalink.mode) {
        this.currentMode = decodedPermalink.mode;
      }
      if (decodedPermalink.prompt !== undefined) {
        this.rawText = decodedPermalink.prompt;
      }
      if (decodedPermalink.showWhitespace !== undefined) {
        this.showWhitespace = decodedPermalink.showWhitespace;
        const wsCheck = document.getElementById("show-whitespace-checkbox") as HTMLInputElement | null;
        if (wsCheck) wsCheck.checked = this.showWhitespace;
      }
    }

    if (this.currentView === "compare") {
      if (this.compareTextInput) {
        if (!this.compareTextInput.value) {
          this.compareTextInput.value = this.rawText || SAMPLES.multilingual;
        }
        this.rawText = this.compareTextInput.value;
      }
      if (this.rawTextInput) this.rawTextInput.value = this.rawText;
    } else {
      if (this.rawTextInput) {
        if (!this.rawTextInput.value || decodedPermalink?.prompt) {
          this.rawTextInput.value = this.rawText || SAMPLES.multilingual;
        }
        this.rawText = this.rawTextInput.value;
      }
      if (this.compareTextInput) this.compareTextInput.value = this.rawText;
    }

    this.updateModelLabels();
    this.renderChatMessages();
    this.switchView(this.currentView);
  }

  public reinit() {
    this.initInitialState();
    this.attachEventListeners();
    this.loadModel(this.currentModel);
  }

  private updateModelLabels() {
    if (this.currentModelDisplay) this.currentModelDisplay.textContent = this.currentModel;
    if (this.headerModelName) this.headerModelName.textContent = this.currentModel;
  }

  private attachEventListeners() {
    this.rawTextInput?.addEventListener("input", () => {
      this.rawText = this.rawTextInput?.value || "";
      if (this.compareTextInput) this.compareTextInput.value = this.rawText;
      this.scheduleTokenize();
    });

    this.compareTextInput?.addEventListener("input", () => {
      this.rawText = this.compareTextInput?.value || "";
      if (this.rawTextInput) this.rawTextInput.value = this.rawText;
      this.scheduleTokenize();
    });

    document.querySelectorAll(".mode-tab-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const mode = (e.currentTarget as HTMLElement).dataset.mode as "raw" | "chat";
        if (mode) this.switchMode(mode);
      });
    });

    const whitespaceCheck = document.getElementById("show-whitespace-checkbox") as HTMLInputElement | null;
    whitespaceCheck?.addEventListener("change", (e) => {
      this.showWhitespace = (e.target as HTMLInputElement).checked;
      this.renderTokenVisuals();
    });

    document.querySelectorAll(".clear-all-btn, #clear-all-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.rawText = "";
        if (this.rawTextInput) this.rawTextInput.value = "";
        if (this.compareTextInput) this.compareTextInput.value = "";
        this.chatMessages = [{ id: Date.now().toString(), role: "user", name: "", content: "" }];
        this.renderChatMessages();

        this.updateStats("", { name: "", tokens: [], count: 0 });

        if (this.tokenSegmentsDisplay) {
          this.tokenSegmentsDisplay.innerHTML = `<span class="text-[#888888] italic">Token segments will appear here as you type...</span>`;
        }
        if (this.tokenIdsDisplay) {
          this.tokenIdsDisplay.innerHTML = `<span class="text-[#888888] italic">Numeric token IDs...</span>`;
        }

        this.tokenizeCurrent();
      });
    });

    document.getElementById("format-prompt-btn")?.addEventListener("click", () => this.trimPrompt());
    document.getElementById("compare-trim-btn")?.addEventListener("click", () => this.trimPrompt());
    document.getElementById("copy-input-btn")?.addEventListener("click", () => this.copyPromptText());
    document.getElementById("compare-copy-btn")?.addEventListener("click", () => this.copyPromptText());

    document.getElementById("copy-token-ids-btn")?.addEventListener("click", () => {
      if (!this.currentResult || this.currentResult.tokens.length === 0) return;
      const ids = this.currentResult.tokens.join(", ");
      navigator.clipboard.writeText(ids);
      const label = document.getElementById("copy-token-label");
      if (label) {
        const prev = label.textContent;
        label.textContent = "Copied!";
        setTimeout(() => { label.textContent = prev; }, 1500);
      }
    });

    // ─── PERMALINK & CODE GENERATOR ACTIONS ───
    document.getElementById("share-permalink-btn")?.addEventListener("click", () => {
      const permalinkUrl = encodePermalinkState({
        model: this.currentModel,
        mode: this.currentMode,
        prompt: this.rawText,
        showWhitespace: this.showWhitespace,
      });

      if (navigator.clipboard) {
        navigator.clipboard.writeText(permalinkUrl).then(() => {
          window.history.replaceState(null, "", permalinkUrl);
          showToast("Shareable permalink copied to clipboard! 🔗");
        }).catch(() => {
          window.history.replaceState(null, "", permalinkUrl);
          showToast("Permalink updated in URL bar! 🔗");
        });
      } else {
        window.history.replaceState(null, "", permalinkUrl);
        showToast("Permalink updated in URL bar! 🔗");
      }
    });

    document.getElementById("code-snippets-btn")?.addEventListener("click", () => {
      this.openCodeSnippetModal();
    });

    document.getElementById("export-json-btn")?.addEventListener("click", () => {
      const charCount = (this.rawText || "").length;
      const wordCount = (this.rawText || "").trim() ? (this.rawText || "").trim().split(/\s+/).length : 0;
      const byteCount = new TextEncoder().encode(this.rawText || "").length;

      exportTokenizationJSON({
        model: this.currentModel,
        mode: this.currentMode,
        text: this.rawText,
        stats: {
          tokens: this.currentResult?.count || 0,
          chars: charCount,
          words: wordCount,
          bytes: byteCount,
        },
        tokenIds: this.currentResult?.tokens || [],
        segments: this.currentResult?.segments,
      });
      showToast("Exported tokenization report as JSON 📄");
    });

    document.getElementById("export-csv-btn")?.addEventListener("click", () => {
      const charCount = (this.rawText || "").length;
      const wordCount = (this.rawText || "").trim() ? (this.rawText || "").trim().split(/\s+/).length : 0;
      const byteCount = new TextEncoder().encode(this.rawText || "").length;

      exportTokenizationCSV({
        model: this.currentModel,
        mode: this.currentMode,
        text: this.rawText,
        stats: {
          tokens: this.currentResult?.count || 0,
          chars: charCount,
          words: wordCount,
          bytes: byteCount,
        },
        tokenIds: this.currentResult?.tokens || [],
        segments: this.currentResult?.segments,
      });
      showToast("Exported tokenization report as CSV 📊");
    });

    // Code Generator Modal Tabs & Actions
    document.querySelectorAll(".code-tab-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const tab = (e.currentTarget as HTMLElement).dataset.tab as any;
        if (tab) {
          this.activeCodeTab = tab;
          document.querySelectorAll(".code-tab-btn").forEach((t) => {
            const isSelected = (t as HTMLElement).dataset.tab === tab;
            t.setAttribute("aria-selected", isSelected ? "true" : "false");
            t.className = isSelected
              ? "code-tab-btn border-b-2 border-[#171717] px-4 py-2.5 text-xs font-semibold text-[#171717] transition-colors"
              : "code-tab-btn border-b-2 border-transparent px-4 py-2.5 text-xs font-medium text-[#666666] hover:text-[#171717] transition-colors";
          });
          this.updateCodeSnippetDisplay();
        }
      });
    });

    document.getElementById("copy-snippet-code-btn")?.addEventListener("click", () => {
      const codePre = document.getElementById("code-snippet-display");
      if (codePre && codePre.textContent) {
        navigator.clipboard.writeText(codePre.textContent);
        showToast("Code snippet copied to clipboard! 📋");
      }
    });

    const closeCodeModal = () => {
      const modal = document.getElementById("code-generator-modal");
      if (modal) modal.classList.add("hidden");
    };

    document.getElementById("close-code-modal-btn")?.addEventListener("click", closeCodeModal);
    document.getElementById("code-modal-backdrop")?.addEventListener("click", closeCodeModal);
    document.getElementById("modal-done-btn")?.addEventListener("click", closeCodeModal);

    const sampleBtn = document.getElementById("sample-prompt-btn");
    const sampleMenu = document.getElementById("sample-prompts-menu");
    sampleBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      sampleMenu?.classList.toggle("hidden");
    });

    document.addEventListener("click", () => {
      sampleMenu?.classList.add("hidden");
    });

    document.querySelectorAll(".sample-item").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const type = (e.currentTarget as HTMLElement).dataset.sample as keyof typeof SAMPLES;
        if (type && SAMPLES[type]) {
          this.rawText = SAMPLES[type];
          if (this.rawTextInput) this.rawTextInput.value = this.rawText;
          if (this.compareTextInput) this.compareTextInput.value = this.rawText;
          if (this.currentMode === "chat") {
            this.switchMode("raw");
          }
          this.tokenizeCurrent();
          sampleMenu?.classList.add("hidden");
        }
      });
    });

    document.getElementById("add-chat-message-btn")?.addEventListener("click", () => {
      const last = this.chatMessages[this.chatMessages.length - 1];
      const nextRole = last?.role === "user" ? "assistant" : "user";
      this.chatMessages.push({
        id: Date.now().toString(),
        role: nextRole,
        name: "",
        content: ""
      });
      this.renderChatMessages();
      this.scheduleTokenize();
    });

    document.getElementById("workbench-model-btn")?.addEventListener("click", () => {
      this.compareTargetIndex = null;
      this.openModelModal();
    });

    document.getElementById("add-compare-model-btn")?.addEventListener("click", () => {
      if (this.compareModels.length >= 6) {
        this.showToast("Maximum 6 models can be compared at once.");
        return;
      }
      this.compareTargetIndex = this.compareModels.length;
      this.openModelModal();
    });

    this.modelModalBackdrop?.addEventListener("click", () => this.closeModelModal());
    document.getElementById("close-model-modal-btn")?.addEventListener("click", () => this.closeModelModal());

    document.addEventListener("keydown", (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        this.compareTargetIndex = null;
        this.openModelModal();
      } else if (e.key === "Escape" && this.modelModal && !this.modelModal.classList.contains("hidden")) {
        this.closeModelModal();
      }
    });

    this.modelSearchInput?.addEventListener("input", (e) => {
      this.filterModels((e.target as HTMLInputElement).value.toLowerCase().trim());
    });

    document.querySelectorAll(".model-option-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const model = (e.currentTarget as HTMLElement).dataset.model as AllOptions;
        if (model && isValidOption(model)) {
          if (this.compareTargetIndex !== null) {
            this.setCompareModel(this.compareTargetIndex, model);
          } else {
            this.changeModel(model);
          }
          this.compareTargetIndex = null;
          this.closeModelModal();
        }
      });
    });
  }

  private switchView(view: "home" | "compare") {
    this.currentView = view;
    if (this.homeView) this.homeView.classList.toggle("hidden", view !== "home");
    if (this.compareView) this.compareView.classList.toggle("hidden", view !== "compare");
    this.tokenizeCurrent();
  }

  private switchMode(mode: "raw" | "chat") {
    this.currentMode = mode;
    const activeClass = "mode-tab-btn rounded-lg bg-white px-3.5 py-1.5 text-xs font-semibold text-[#171717] shadow-sm transition-all";
    const inactiveClass = "mode-tab-btn rounded-lg px-3.5 py-1.5 text-xs font-medium text-[#666666] hover:text-[#171717] transition-all";

    document.querySelectorAll('.mode-tab-btn[data-mode="raw"]').forEach((btn) => {
      btn.className = mode === "raw" ? activeClass : inactiveClass;
      btn.setAttribute("aria-selected", mode === "raw" ? "true" : "false");
    });
    document.querySelectorAll('.mode-tab-btn[data-mode="chat"]').forEach((btn) => {
      btn.className = mode === "chat" ? activeClass : inactiveClass;
      btn.setAttribute("aria-selected", mode === "chat" ? "true" : "false");
    });

    if (this.rawInputContainer) this.rawInputContainer.classList.toggle("hidden", mode !== "raw");
    if (this.chatInputContainer) this.chatInputContainer.classList.toggle("hidden", mode !== "chat");

    this.tokenizeCurrent();
  }

  private async loadModel(model: AllOptions) {
    this.isTokenizerLoading = true;
    this.setLoading(true);
    try {
      this.currentTokenizer = await createTokenizer(model);
      this.tokenizeCurrent();
    } catch (err: any) {
      console.error("Tokenizer load failure", err);
      this.showToast(`Error loading tokenizer for ${model}: ${err.message}`);
    } finally {
      this.isTokenizerLoading = false;
      this.setLoading(false);
    }
  }

  private changeModel(model: AllOptions) {
    this.currentModel = model;
    this.updateModelLabels();
    this.loadModel(model);
  }

  private setCompareModel(index: number, model: AllOptions) {
    if (index >= 0 && index <= this.compareModels.length) {
      this.compareModels[index] = model;
      this.tokenizeCompare();
    }
  }

  private setLoading(loading: boolean) {
    if (this.tokenizerLoadingIndicator) {
      this.tokenizerLoadingIndicator.classList.toggle("hidden", !loading);
      this.tokenizerLoadingIndicator.classList.toggle("flex", loading);
    }
    const dot = document.getElementById("model-status-dot");
    if (dot) {
      dot.className = loading
        ? "h-2 w-2 rounded-full bg-amber-500 animate-ping"
        : "h-2 w-2 rounded-full bg-emerald-500";
    }
  }

  private scheduleTokenize() {
    if (this.debounceTimer) clearTimeout(this.debounceTimer);
    this.debounceTimer = setTimeout(() => {
      this.tokenizeCurrent();
    }, 100);
  }

  private tokenizeCurrent() {
    if (this.currentView === "home") {
      const textToTokenize = this.currentMode === "raw" ? this.rawText : this.buildChatString();

      if (!this.currentTokenizer) {
        this.updateStats(textToTokenize, { name: this.currentModel, tokens: [], count: 0 });
        return;
      }

      try {
        this.currentResult = this.currentTokenizer.tokenize(textToTokenize);
        this.updateStats(textToTokenize, this.currentResult);
        this.renderTokenVisuals();
      } catch (err: any) {
        console.error("Tokenization error", err);
      }
    } else {
      this.tokenizeCompare();
    }
  }

  private async tokenizeCompare() {
    const compareGrid = document.getElementById("compare-models-grid");
    const summaryBadges = document.getElementById("compare-summary-badges");
    if (!compareGrid) return;

    if (this.compareTextInput && this.compareTextInput.value) {
      this.rawText = this.compareTextInput.value;
    }
    const textToTokenize = this.rawText;
    this.updateStats(textToTokenize, { name: "", tokens: [], count: 0 });

    const modelResults = await Promise.all(
      this.compareModels.map(async (model) => {
        let tokCount = 0;
        let segments: any[] = [];
        try {
          const tokenizer = await createTokenizer(model);
          const res = tokenizer.tokenize(textToTokenize);
          tokCount = res.count;
          segments = res.segments || [];
        } catch (e) {
          tokCount = Math.ceil(textToTokenize.length / 4);
        }
        return { model, tokCount, segments };
      })
    );

    let cardsHtml = "";
    let summaryHtml = "";

    modelResults.forEach(({ model, tokCount, segments }, i) => {
      const ratio = textToTokenize.length > 0 ? (textToTokenize.length / Math.max(1, tokCount)).toFixed(2) : "0.00";
      const cost = ((tokCount / 1000000) * 2.5).toFixed(6);

      summaryHtml += `<span class="inline-flex items-center gap-1.5 rounded-lg border border-[#ebebeb] bg-[#fafafa] px-2.5 py-1 text-xs font-mono font-medium text-[#171717]">
        <span class="font-semibold">${model}:</span>
        <span class="text-blue-600 font-bold">${tokCount} tokens</span>
      </span>`;

      let segVisuals = "";
      segments.forEach((seg, idx) => {
        const colorClass = `token-c-${idx % 16}`;
        const safeText = this.escapeHtml(seg.text);
        segVisuals += `<span class="token-segment ${colorClass}">${safeText}</span>`;
      });

      cardsHtml += `
        <div class="flex flex-col rounded-2xl border border-[#ebebeb] bg-white p-5 shadow-sm space-y-4 min-h-[300px]">
          <div class="flex items-center justify-between">
            <button type="button" class="compare-card-model-btn font-mono text-xs font-bold text-[#171717] hover:underline cursor-pointer" data-card-idx="${i}">
              ${model} ⚙️
            </button>
            <button type="button" class="remove-compare-model-btn text-[#888888] hover:text-red-600 text-xs font-semibold cursor-pointer" data-card-idx="${i}">
              Remove
            </button>
          </div>
          <div class="grid grid-cols-3 gap-2 rounded-xl bg-[#fafafa] p-3 text-center font-mono">
            <div>
              <div class="text-[10px] text-[#888888] uppercase">Tokens</div>
              <div class="text-lg font-bold text-[#171717]">${tokCount}</div>
            </div>
            <div>
              <div class="text-[10px] text-[#888888] uppercase">Chars/Tok</div>
              <div class="text-lg font-bold text-[#171717]">${ratio}</div>
            </div>
            <div>
              <div class="text-[10px] text-[#888888] uppercase">Est. Cost</div>
              <div class="text-xs font-semibold text-emerald-600">~$${cost}</div>
            </div>
          </div>
          <div class="min-h-[140px] max-h-[220px] overflow-y-auto rounded-xl border border-[#ebebeb] bg-[#fafafa] p-3 font-mono text-xs leading-relaxed text-[#171717] shadow-inner break-words">
            ${segVisuals || '<span class="text-[#888888] italic">No tokens</span>'}
          </div>
        </div>
      `;
    });

    compareGrid.innerHTML = cardsHtml;
    if (summaryBadges) summaryBadges.innerHTML = summaryHtml;

    compareGrid.querySelectorAll(".compare-card-model-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const idx = parseInt((e.currentTarget as HTMLElement).dataset.cardIdx || "0", 10);
        this.compareTargetIndex = idx;
        this.openModelModal();
      });
    });

    compareGrid.querySelectorAll(".remove-compare-model-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const idx = parseInt((e.currentTarget as HTMLElement).dataset.cardIdx || "0", 10);
        this.compareModels.splice(idx, 1);
        this.tokenizeCompare();
      });
    });
  }

  private updateStats(text: string, result: TokenizerResult) {
    document.querySelectorAll(".stat-token-count, #stat-token-count").forEach((el) => {
      el.textContent = result.count.toLocaleString();
    });
    document.querySelectorAll(".stat-char-count, #stat-char-count").forEach((el) => {
      el.textContent = text.length.toLocaleString();
    });

    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    document.querySelectorAll(".stat-word-count, #stat-word-count").forEach((el) => {
      el.textContent = words.toLocaleString();
    });

    const bytes = new TextEncoder().encode(text).length;
    document.querySelectorAll(".stat-byte-count, #stat-byte-count").forEach((el) => {
      el.textContent = bytes.toLocaleString();
    });
  }

  private renderTokenVisuals() {
    if (!this.tokenSegmentsDisplay || !this.tokenIdsDisplay || !this.currentResult) return;

    if (this.currentResult.count === 0 || this.rawText.length === 0) {
      this.tokenSegmentsDisplay.innerHTML = `<span class="text-[#888888] italic">Token segments will appear here as you type...</span>`;
      this.tokenIdsDisplay.innerHTML = `<span class="text-[#888888] italic">Numeric token IDs...</span>`;
      return;
    }

    const segments = this.currentResult.segments || [];
    let segmentsHtml = "";
    segments.forEach((seg, idx) => {
      const colorClass = `token-c-${idx % 16}`;
      const displayText = this.showWhitespace ? this.encodeWhitespace(seg.text) : seg.text;
      const safeText = this.escapeHtml(displayText);
      segmentsHtml += `<span class="token-segment ${colorClass}" data-segment-idx="${idx}">${safeText}</span>`;
    });
    this.tokenSegmentsDisplay.innerHTML = segmentsHtml || `<span class="text-[#888888] italic">Token segments will appear here as you type...</span>`;

    let idsHtml = "";
    segments.forEach((seg, segIdx) => {
      seg.tokens.forEach((t) => {
        idsHtml += `<span class="token-id-chip" data-segment-idx="${segIdx}" data-token-id="${t.id}">${t.id}</span>`;
      });
    });
    this.tokenIdsDisplay.innerHTML = idsHtml || `<span class="text-[#888888] italic">Numeric token IDs...</span>`;

    this.tokenSegmentsDisplay.querySelectorAll(".token-segment").forEach((el) => {
      el.addEventListener("mouseenter", (e) => {
        const segIdx = parseInt((el as HTMLElement).dataset.segmentIdx || "-1", 10);
        this.highlightSegment(segIdx);
      });
      el.addEventListener("mouseleave", () => this.clearHighlight());
    });

    this.tokenIdsDisplay.querySelectorAll(".token-id-chip").forEach((el) => {
      el.addEventListener("mouseenter", (e) => {
        const segIdx = parseInt((el as HTMLElement).dataset.segmentIdx || "-1", 10);
        this.highlightSegment(segIdx);
      });
      el.addEventListener("mouseleave", () => this.clearHighlight());
    });
  }

  private highlightSegment(segIdx: number) {
    if (segIdx < 0 || !this.currentResult?.segments?.[segIdx]) return;
    const seg = this.currentResult.segments[segIdx];

    this.tokenSegmentsDisplay?.querySelectorAll(".token-segment").forEach((el) => {
      const idx = parseInt((el as HTMLElement).dataset.segmentIdx || "-1", 10);
      el.classList.toggle("is-active", idx === segIdx);
    });

    this.tokenIdsDisplay?.querySelectorAll(".token-id-chip").forEach((el) => {
      const idx = parseInt((el as HTMLElement).dataset.segmentIdx || "-1", 10);
      el.classList.toggle("is-active", idx === segIdx);
    });

    if (this.activeHoverInfo) {
      const tokenIds = seg.tokens.map((t) => t.id).join(", ");
      const byteLen = new TextEncoder().encode(seg.text).length;
      this.activeHoverInfo.textContent = `Token ID: [${tokenIds}] • Length: ${seg.text.length} chars • ${byteLen} bytes`;
    }
  }

  private clearHighlight() {
    this.tokenSegmentsDisplay?.querySelectorAll(".token-segment").forEach((el) => {
      el.classList.remove("is-active");
    });
    this.tokenIdsDisplay?.querySelectorAll(".token-id-chip").forEach((el) => {
      el.classList.remove("is-active");
    });
    if (this.activeHoverInfo) {
      this.activeHoverInfo.textContent = "";
    }
  }

  private renderChatMessages() {
    if (!this.chatMessagesList) return;

    this.chatMessagesList.innerHTML = this.chatMessages
      .map((msg, i) => `
        <div class="flex flex-col gap-2 rounded-xl border border-[#ebebeb] bg-[#fafafa] p-3 transition-colors hover:border-[#a1a1a1]" data-msg-id="${msg.id}">
          <div class="flex items-center justify-between gap-2">
            <select class="chat-role-select rounded-lg border border-[#ebebeb] bg-white px-2.5 py-1 text-xs font-semibold text-[#171717] focus:border-[#171717] focus:outline-none" data-msg-idx="${i}">
              <option value="system" ${msg.role === "system" ? "selected" : ""}>System</option>
              <option value="user" ${msg.role === "user" ? "selected" : ""}>User</option>
              <option value="assistant" ${msg.role === "assistant" ? "selected" : ""}>Assistant</option>
              <option value="system-name" ${msg.role === "system-name" ? "selected" : ""}>Custom Role</option>
            </select>
            ${msg.role === "system-name" ? `
              <input
                type="text"
                class="chat-name-input flex-1 rounded-lg border border-[#ebebeb] bg-white px-2.5 py-1 text-xs text-[#171717] focus:border-[#171717] focus:outline-none"
                placeholder="Role Name"
                value="${this.escapeHtml(msg.name)}"
                data-msg-idx="${i}"
              />
            ` : ""}
            <button
              type="button"
              class="delete-chat-msg-btn rounded-md p-1 text-[#888888] hover:bg-[#ebebeb] hover:text-red-600 transition-colors"
              data-msg-idx="${i}"
              title="Delete message"
            >
              <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>
          <textarea
            class="chat-content-textarea w-full rounded-lg border border-[#ebebeb] bg-white p-2.5 font-mono text-xs leading-relaxed text-[#171717] focus:border-[#171717] focus:outline-none min-h-[64px]"
            placeholder="Message content..."
            data-msg-idx="${i}"
          >${this.escapeHtml(msg.content)}</textarea>
        </div>
      `)
      .join("");

    this.chatMessagesList.querySelectorAll(".chat-role-select").forEach((sel) => {
      sel.addEventListener("change", (e) => {
        const idx = parseInt((e.target as HTMLSelectElement).dataset.msgIdx || "0", 10);
        this.chatMessages[idx].role = (e.target as HTMLSelectElement).value as any;
        this.renderChatMessages();
        this.scheduleTokenize();
      });
    });

    this.chatMessagesList.querySelectorAll(".chat-name-input").forEach((inp) => {
      inp.addEventListener("input", (e) => {
        const idx = parseInt((e.target as HTMLInputElement).dataset.msgIdx || "0", 10);
        this.chatMessages[idx].name = (e.target as HTMLInputElement).value;
        this.scheduleTokenize();
      });
    });

    this.chatMessagesList.querySelectorAll(".chat-content-textarea").forEach((txt) => {
      txt.addEventListener("input", (e) => {
        const idx = parseInt((e.target as HTMLTextAreaElement).dataset.msgIdx || "0", 10);
        this.chatMessages[idx].content = (e.target as HTMLTextAreaElement).value;
        this.scheduleTokenize();
      });
    });

    this.chatMessagesList.querySelectorAll(".delete-chat-msg-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const idx = parseInt((e.currentTarget as HTMLElement).dataset.msgIdx || "0", 10);
        this.chatMessages.splice(idx, 1);
        this.renderChatMessages();
        this.scheduleTokenize();
      });
    });
  }

  private buildChatString(): string {
    return this.chatMessages
      .map((m) => `<|im_start|>${m.role}${m.name ? ` name=${m.name}` : ""}\n${m.content}<|im_end|>`)
      .join("\n");
  }

  private trimPrompt() {
    this.rawText = this.rawText.trim();
    if (this.rawTextInput) this.rawTextInput.value = this.rawText;
    if (this.compareTextInput) this.compareTextInput.value = this.rawText;
    this.tokenizeCurrent();
  }

  private copyPromptText() {
    if (!this.rawText) return;
    navigator.clipboard.writeText(this.rawText);
    this.showToast("Prompt text copied to clipboard!");
  }

  private encodeWhitespace(str: string): string {
    return str.replace(/ /g, "•").replace(/\n/g, "↵\n").replace(/\t/g, "→\t");
  }

  private escapeHtml(str: string): string {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  private openModelModal() {
    if (this.modelModal) {
      this.modelModal.classList.remove("hidden");
      this.modelModal.classList.add("flex");
      this.modelSearchInput?.focus();
    }
  }

  private closeModelModal() {
    if (this.modelModal) {
      this.modelModal.classList.add("hidden");
      this.modelModal.classList.remove("flex");
    }
  }

  private filterModels(query: string) {
    const groups = document.querySelectorAll(".model-category-group");
    let hasMatch = false;

    groups.forEach((group) => {
      let groupMatch = false;
      const btns = group.querySelectorAll(".model-option-btn");
      btns.forEach((btn) => {
        const modelName = (btn as HTMLElement).dataset.model || "";
        const matches = modelName.toLowerCase().includes(query);
        (btn as HTMLElement).classList.toggle("hidden", !matches);
        if (matches) groupMatch = true;
      });
      (group as HTMLElement).classList.toggle("hidden", !groupMatch);
      if (groupMatch) hasMatch = true;
    });

    const noModelsFound = document.getElementById("no-models-found");
    if (noModelsFound) noModelsFound.classList.toggle("hidden", hasMatch);
  }

  private openCodeSnippetModal() {
    const modal = document.getElementById("code-generator-modal");
    if (modal) {
      modal.classList.remove("hidden");
      this.updateCodeSnippetDisplay();
    }
  }

  private updateCodeSnippetDisplay() {
    const display = document.getElementById("code-snippet-display");
    const badge = document.getElementById("code-modal-model-badge");
    const desc = document.getElementById("code-tab-description");

    if (badge) badge.textContent = this.currentModel;

    let snippet = "";
    let descriptionText = "";

    const opts = {
      model: this.currentModel,
      text: this.rawText,
      mode: this.currentMode,
    };

    switch (this.activeCodeTab) {
      case "tiktoken":
        snippet = generateTiktokenPythonSnippet(opts);
        descriptionText = `Python (tiktoken) • Model: ${this.currentModel}`;
        break;
      case "transformers":
        snippet = generateTransformersPythonSnippet(opts);
        descriptionText = `Python (Hugging Face transformers) • Model: ${this.currentModel}`;
        break;
      case "javascript":
        snippet = generateJavaScriptSnippet(opts);
        descriptionText = `JavaScript / TypeScript • Model: ${this.currentModel}`;
        break;
      case "langchain":
        snippet = generateLangChainSnippet(opts);
        descriptionText = `LangChain Python & TypeScript • Model: ${this.currentModel}`;
        break;
      case "llamaindex":
        snippet = generateLlamaIndexSnippet(opts);
        descriptionText = `LlamaIndex Python NodeParser • Model: ${this.currentModel}`;
        break;
    }

    if (display) {
      display.textContent = snippet;
    }
    if (desc) {
      desc.textContent = descriptionText;
    }
  }

  private showToast(msg: string) {
    showToast(msg);
  }
}

let appInstance: TokenMatrixApp | null = null;

function initTokenMatrix() {
  if (!appInstance) {
    appInstance = new TokenMatrixApp();
  } else {
    appInstance.reinit();
  }
}

if (typeof window !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initTokenMatrix);
  } else {
    initTokenMatrix();
  }
  document.addEventListener("astro:page-load", initTokenMatrix);
}