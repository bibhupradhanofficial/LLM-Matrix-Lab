import { createTokenizer, type Tokenizer, type TokenizerResult } from "~/models/tokenizer";
import { isValidOption, type AllOptions } from "~/models";

interface ChatMessage {
  id: string;
  role: "system" | "user" | "assistant" | "system-name";
  name: string;
  content: string;
}

const SAMPLES = {
  code: `async function streamTokens(prompt: string, model = "gpt-4o") {
  const response = await fetch("/api/v1/encode", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt, model })
  });
  return response.json();
}`,
  json: `{
  "model": "gpt-4o",
  "temperature": 0.7,
  "max_tokens": 4096,
  "system_fingerprint": "fp_tokenmatrix_v1",
  "messages": [
    { "role": "system", "content": "You are TokenMatrix, a high-performance token analyzer." },
    { "role": "user", "content": "Explain Byte-Pair Encoding in two sentences." }
  ]
}`,
  markdown: `# TokenMatrix System Prompt

You are an expert AI compiler and token engineer.
- **Accuracy**: Always provide exact byte-accurate token counts.
- **Performance**: Minimize latency and unnecessary whitespace.
- **Output Format**: Format all analysis as structured JSON tables.`,
  multilingual: `Hello World! 🌍
こんにちは世界 (Japanese)
مرحبا بالعالم (Arabic)
Schöne Grüße aus München (German)
Equation: E = mc² ± ∫ f(x) dx ⚡`
};

class TokenMatrixApp {
  private currentModel: AllOptions = "gpt-4o";
  private currentMode: "raw" | "chat" = "raw";
  private currentView: "home" | "compare" = "home";
  private compareModels: AllOptions[] = ["gpt-4o", "deepseek-ai/DeepSeek-R1", "google/gemma-7b"];
  private compareTargetIndex: number | null = null;

  private rawText: string = "";
  private chatMessages: ChatMessage[] = [
    { id: "1", role: "system", name: "", content: "You are a helpful assistant" },
    { id: "2", role: "user", name: "", content: "Hello! What is TokenMatrix?" }
  ];
  private showWhitespace: boolean = false;
  private currentTokenizer: Tokenizer | null = null;
  private currentResult: TokenizerResult | null = null;
  private debounceTimer: number | null = null;

  // DOM Elements
  private rawTextInput!: HTMLTextAreaElement;
  private compareTextInput!: HTMLTextAreaElement;
  private tokenSegmentsDisplay!: HTMLElement;
  private tokenIdsDisplay!: HTMLElement;
  private activeHoverInfo!: HTMLElement;
  private statTokenCount!: HTMLElement;
  private statCharCount!: HTMLElement;
  private statWordCount!: HTMLElement;
  private statByteCount!: HTMLElement;
  private currentModelDisplay!: HTMLElement;
  private headerModelName!: HTMLElement;
  private tokenizerLoadingIndicator!: HTMLElement;
  private modelModal!: HTMLElement;
  private modelModalBackdrop!: HTMLElement;
  private modelSearchInput!: HTMLInputElement;
  private noModelsFound!: HTMLElement;
  private chatInputContainer!: HTMLElement;
  private rawInputContainer!: HTMLElement;
  private chatMessagesList!: HTMLElement;
  private tabRawBtn!: HTMLElement;
  private tabChatBtn!: HTMLElement;

  // Views & Compare DOM
  private homeView!: HTMLElement;
  private compareView!: HTMLElement;
  private navTabHome!: HTMLElement;
  private navTabCompare!: HTMLElement;
  private compareSummaryBadges!: HTMLElement;
  private compareModelsGrid!: HTMLElement;

  constructor() {
    this.initDOM();
    this.initInitialState();
    this.attachEventListeners();
    this.loadModel(this.currentModel);
  }

  private initDOM() {
    this.rawTextInput = document.getElementById("raw-text-input") as HTMLTextAreaElement;
    this.compareTextInput = document.getElementById("compare-text-input") as HTMLTextAreaElement;
    this.tokenSegmentsDisplay = document.getElementById("token-segments-display") as HTMLElement;
    this.tokenIdsDisplay = document.getElementById("token-ids-display") as HTMLElement;
    this.activeHoverInfo = document.getElementById("active-hover-info") as HTMLElement;
    this.statTokenCount = document.getElementById("stat-token-count") as HTMLElement;
    this.statCharCount = document.getElementById("stat-char-count") as HTMLElement;
    this.statWordCount = document.getElementById("stat-word-count") as HTMLElement;
    this.statByteCount = document.getElementById("stat-byte-count") as HTMLElement;
    this.currentModelDisplay = document.getElementById("current-model-display") as HTMLElement;
    this.headerModelName = document.getElementById("header-model-name") as HTMLElement;
    this.tokenizerLoadingIndicator = document.getElementById("tokenizer-loading-indicator") as HTMLElement;
    this.modelModal = document.getElementById("model-modal") as HTMLElement;
    this.modelModalBackdrop = document.getElementById("model-modal-backdrop") as HTMLElement;
    this.modelSearchInput = document.getElementById("model-search-input") as HTMLInputElement;
    this.noModelsFound = document.getElementById("no-models-found") as HTMLElement;
    this.chatInputContainer = document.getElementById("chat-input-container") as HTMLElement;
    this.rawInputContainer = document.getElementById("raw-input-container") as HTMLElement;
    this.chatMessagesList = document.getElementById("chat-messages-list") as HTMLElement;
    this.tabRawBtn = document.getElementById("tab-raw") as HTMLElement;
    this.tabChatBtn = document.getElementById("tab-chat") as HTMLElement;

    // View elements
    this.homeView = document.getElementById("home-view") as HTMLElement;
    this.compareView = document.getElementById("compare-view") as HTMLElement;
    this.navTabHome = document.getElementById("nav-tab-home") as HTMLElement;
    this.navTabCompare = document.getElementById("nav-tab-compare") as HTMLElement;
    this.compareSummaryBadges = document.getElementById("compare-summary-badges") as HTMLElement;
    this.compareModelsGrid = document.getElementById("compare-models-grid") as HTMLElement;
  }

  private initInitialState() {
    this.compareModels = ["gpt-4o", "deepseek-ai/DeepSeek-R1", "google/gemma-7b"];
    const params = new URLSearchParams(window.location.search);
    const modelParam = params.get("model");
    if (modelParam && isValidOption(modelParam)) {
      this.currentModel = modelParam;
    }

    this.rawText = SAMPLES.multilingual;
    if (this.rawTextInput) {
      this.rawTextInput.value = this.rawText;
    }
    if (this.compareTextInput) {
      this.compareTextInput.value = this.rawText;
    }

    this.updateModelLabels();
    this.renderChatMessages();
  }

  private updateModelLabels() {
    if (this.currentModelDisplay) this.currentModelDisplay.textContent = this.currentModel;
    if (this.headerModelName) this.headerModelName.textContent = this.currentModel;
  }

  private attachEventListeners() {
    // Navigation Tabs (Home vs Compare)
    this.navTabHome?.addEventListener("click", () => this.switchView("home"));
    this.navTabCompare?.addEventListener("click", () => this.switchView("compare"));

    // Textarea inputs sync
    this.rawTextInput?.addEventListener("input", () => {
      this.rawText = this.rawTextInput.value;
      if (this.compareTextInput) this.compareTextInput.value = this.rawText;
      this.scheduleTokenize();
    });

    this.compareTextInput?.addEventListener("input", () => {
      this.rawText = this.compareTextInput.value;
      if (this.rawTextInput) this.rawTextInput.value = this.rawText;
      this.scheduleTokenize();
    });

    // Mode tabs (Raw vs Chat)
    this.tabRawBtn?.addEventListener("click", () => this.switchMode("raw"));
    this.tabChatBtn?.addEventListener("click", () => this.switchMode("chat"));

    // Whitespace checkbox
    const whitespaceCheck = document.getElementById("show-whitespace-checkbox") as HTMLInputElement;
    whitespaceCheck?.addEventListener("change", (e) => {
      this.showWhitespace = (e.target as HTMLInputElement).checked;
      this.renderTokenVisuals();
    });

    // Clear button
    document.getElementById("clear-all-btn")?.addEventListener("click", () => {
      this.rawText = "";
      if (this.rawTextInput) this.rawTextInput.value = "";
      if (this.compareTextInput) this.compareTextInput.value = "";
      this.chatMessages = [{ id: Date.now().toString(), role: "user", name: "", content: "" }];
      this.renderChatMessages();
      this.tokenizeCurrent();
    });

    // Trim / format buttons
    document.getElementById("format-prompt-btn")?.addEventListener("click", () => this.trimPrompt());
    document.getElementById("compare-trim-btn")?.addEventListener("click", () => this.trimPrompt());

    // Copy Prompt Buttons
    document.getElementById("copy-input-btn")?.addEventListener("click", () => this.copyPromptText());
    document.getElementById("compare-copy-btn")?.addEventListener("click", () => this.copyPromptText());

    // Copy Token IDs Button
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

    // Sample prompts dropdown toggle
    const sampleBtn = document.getElementById("sample-prompt-btn");
    const sampleMenu = document.getElementById("sample-prompts-menu");
    sampleBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      sampleMenu?.classList.toggle("hidden");
    });

    document.addEventListener("click", () => {
      sampleMenu?.classList.add("hidden");
    });

    // Sample item clicks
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
        }
      });
    });

    // Add chat message turn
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

    // Model Modal Openers
    const openModalForHome = () => {
      this.compareTargetIndex = null;
      this.openModelModal();
    };
    document.getElementById("workbench-model-btn")?.addEventListener("click", openModalForHome);

    // Add Compare Model Button
    document.getElementById("add-compare-model-btn")?.addEventListener("click", () => {
      if (this.compareModels.length >= 6) {
        this.showToast("Maximum 6 models can be compared at once.");
        return;
      }
      this.compareTargetIndex = this.compareModels.length;
      this.openModelModal();
    });

    // Modal Close
    this.modelModalBackdrop?.addEventListener("click", () => this.closeModelModal());

    // Keyboard Shortcuts
    document.addEventListener("keydown", (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        this.compareTargetIndex = null;
        this.openModelModal();
      } else if (e.key === "Escape" && this.modelModal && !this.modelModal.classList.contains("hidden")) {
        this.closeModelModal();
      }
    });

    // Search input inside model modal
    this.modelSearchInput?.addEventListener("input", (e) => {
      this.filterModels((e.target as HTMLInputElement).value.toLowerCase().trim());
    });

    // Modal option click
    document.querySelectorAll(".model-option-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const model = (e.currentTarget as HTMLElement).dataset.model as AllOptions;
        if (model && isValidOption(model)) {
          if (this.compareTargetIndex !== null) {
            this.setCompareModel(this.compareTargetIndex, model);
          } else {
            this.changeModel(model);
          }
          this.closeModelModal();
        }
      });
    });
  }

  private switchView(view: "home" | "compare") {
    this.currentView = view;

    if (view === "home") {
      this.navTabHome.className = "nav-tab-btn flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-1.5 text-xs font-semibold text-[#171717] shadow-sm transition-all";
      this.navTabCompare.className = "nav-tab-btn flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium text-[#666666] hover:text-[#171717] transition-all";
      this.homeView?.classList.remove("hidden");
      this.compareView?.classList.add("hidden");
    } else {
      this.navTabCompare.className = "nav-tab-btn flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-1.5 text-xs font-semibold text-[#171717] shadow-sm transition-all";
      this.navTabHome.className = "nav-tab-btn flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium text-[#666666] hover:text-[#171717] transition-all";
      this.compareView?.classList.remove("hidden");
      this.homeView?.classList.add("hidden");
    }

    this.tokenizeCurrent();
  }

  private trimPrompt() {
    this.rawText = this.rawText.trim();
    if (this.rawTextInput) this.rawTextInput.value = this.rawText;
    if (this.compareTextInput) this.compareTextInput.value = this.rawText;
    this.scheduleTokenize();
  }

  private copyPromptText() {
    const textToCopy = this.currentMode === "raw" ? this.rawText : this.buildChatString();
    navigator.clipboard.writeText(textToCopy);
    this.showToast("Prompt copied to clipboard!");
  }

  private openModelModal() {
    this.modelModal?.classList.remove("hidden");
    this.modelModal?.classList.add("flex");
    if (this.modelSearchInput) {
      this.modelSearchInput.value = "";
      this.filterModels("");
      setTimeout(() => this.modelSearchInput.focus(), 50);
    }
  }

  private closeModelModal() {
    this.modelModal?.classList.add("hidden");
    this.modelModal?.classList.remove("flex");
    this.compareTargetIndex = null;
  }

  private filterModels(query: string) {
    let matches = 0;
    const buttons = document.querySelectorAll(".model-option-btn") as NodeListOf<HTMLElement>;
    buttons.forEach((btn) => {
      const model = btn.dataset.model?.toLowerCase() || "";
      const isMatch = model.includes(query);
      btn.style.display = isMatch ? "flex" : "none";
      if (isMatch) matches++;
    });

    document.querySelectorAll(".model-category-group").forEach((group) => {
      const hasVisible = Array.from(group.querySelectorAll(".model-option-btn")).some(
        (b) => (b as HTMLElement).style.display !== "none"
      );
      (group as HTMLElement).style.display = hasVisible ? "block" : "none";
    });

    if (this.noModelsFound) {
      this.noModelsFound.classList.toggle("hidden", matches > 0);
    }
  }

  private async changeModel(model: AllOptions) {
    if (this.currentModel === model) return;
    this.currentModel = model;
    this.updateModelLabels();

    const url = new URL(window.location.href);
    url.searchParams.set("model", model);
    window.history.pushState({}, "", url.toString());

    await this.loadModel(model);
  }

  private setCompareModel(index: number, model: AllOptions) {
    if (index >= 0 && index < this.compareModels.length) {
      this.compareModels[index] = model;
    } else {
      this.compareModels.push(model);
    }
    this.tokenizeCurrent();
  }

  private removeCompareModel(index: number) {
    if (this.compareModels.length <= 2) {
      this.showToast("At least 2 models are required for comparison.");
      return;
    }
    this.compareModels.splice(index, 1);
    this.tokenizeCurrent();
  }

  private async loadModel(model: AllOptions) {
    this.setLoading(true);
    try {
      this.currentTokenizer = await createTokenizer(model);
      this.tokenizeCurrent();
    } catch (err: any) {
      console.error("Tokenizer load failure", err);
      this.showToast(`Error loading tokenizer for ${model}: ${err.message}`);
    } finally {
      this.setLoading(false);
    }
  }

  private setLoading(isLoading: boolean) {
    if (this.tokenizerLoadingIndicator) {
      this.tokenizerLoadingIndicator.classList.toggle("hidden", !isLoading);
      this.tokenizerLoadingIndicator.classList.toggle("flex", isLoading);
    }
  }

  private switchMode(mode: "raw" | "chat") {
    this.currentMode = mode;
    if (mode === "raw") {
      this.tabRawBtn.className = "mode-tab-btn rounded-lg bg-white px-3.5 py-1.5 text-xs font-semibold text-[#171717] shadow-sm transition-all";
      this.tabChatBtn.className = "mode-tab-btn rounded-lg px-3.5 py-1.5 text-xs font-medium text-[#666666] hover:text-[#171717] transition-all";
      this.rawInputContainer.classList.remove("hidden");
      this.rawInputContainer.classList.add("flex");
      this.chatInputContainer.classList.add("hidden");
      this.chatInputContainer.classList.remove("flex");
    } else {
      this.tabChatBtn.className = "mode-tab-btn rounded-lg bg-white px-3.5 py-1.5 text-xs font-semibold text-[#171717] shadow-sm transition-all";
      this.tabRawBtn.className = "mode-tab-btn rounded-lg px-3.5 py-1.5 text-xs font-medium text-[#666666] hover:text-[#171717] transition-all";
      this.chatInputContainer.classList.remove("hidden");
      this.chatInputContainer.classList.add("flex");
      this.rawInputContainer.classList.add("hidden");
      this.rawInputContainer.classList.remove("flex");
    }
    this.tokenizeCurrent();
  }

  private scheduleTokenize() {
    if (this.debounceTimer) clearTimeout(this.debounceTimer);
    this.debounceTimer = window.setTimeout(() => {
      this.tokenizeCurrent();
    }, 100);
  }

  private buildChatString(): string {
    const isGpt3 = this.currentModel === "gpt-3.5-turbo";
    const msgSep = isGpt3 ? "\n" : "";
    const roleSep = isGpt3 ? "\n" : "<|im_sep|>";

    return [
      this.chatMessages
        .map(({ name, role, content }) => {
          return `<|im_start|>${name || role}${roleSep}${content}<|im_end|>`;
        })
        .join(msgSep),
      `<|im_start|>assistant${roleSep}`
    ].join(msgSep);
  }

  private tokenizeCurrent() {
    if (this.currentView === "home") {
      if (!this.currentTokenizer) return;
      const textToTokenize = this.currentMode === "raw" ? this.rawText : this.buildChatString();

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
    if (!this.compareModelsGrid) return;
    const textToTokenize = this.rawText;

    // Render skeleton cards first if needed
    let gridHtml = "";
    this.compareModels.forEach((model, i) => {
      gridHtml += `
        <section class="flex flex-col rounded-2xl border border-[#ebebeb] bg-white p-5 shadow-sm space-y-4" data-compare-idx="${i}">
          <div class="flex items-center justify-between gap-2 border-b border-[#f5f5f5] pb-3">
            <div class="flex items-center gap-2">
              <span class="h-2 w-2 rounded-full bg-emerald-500"></span>
              <button
                type="button"
                class="change-compare-model-btn font-mono text-xs font-bold text-[#171717] hover:underline flex items-center gap-1.5"
                data-compare-idx="${i}"
              >
                <span>${model}</span>
                <svg class="h-3 w-3 text-[#888888]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"></polyline></svg>
              </button>
            </div>
            ${this.compareModels.length > 2 ? `
              <button
                type="button"
                class="remove-compare-model-btn rounded p-1 text-[#888888] hover:bg-[#f5f5f5] hover:text-red-600 transition-colors"
                data-compare-idx="${i}"
                title="Remove model"
              >
                <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </button>
            ` : ""}
          </div>

          <div class="grid grid-cols-3 gap-2 text-center bg-[#fafafa] rounded-xl p-2.5 border border-[#ebebeb]">
            <div>
              <span class="block text-[10px] font-mono uppercase text-[#888888]">Tokens</span>
              <span class="compare-card-tokens font-mono text-base font-bold text-[#171717]" id="comp-tokens-${i}">…</span>
            </div>
            <div>
              <span class="block text-[10px] font-mono uppercase text-[#888888]">Chars</span>
              <span class="compare-card-chars font-mono text-base font-semibold text-[#171717]">${textToTokenize.length}</span>
            </div>
            <div>
              <span class="block text-[10px] font-mono uppercase text-[#888888]">Bytes</span>
              <span class="compare-card-bytes font-mono text-base font-semibold text-[#171717]">${new TextEncoder().encode(textToTokenize).length}</span>
            </div>
          </div>

          <div>
            <span class="block mb-1 text-[10px] font-mono uppercase font-semibold text-[#888888]">Token Segments</span>
            <div
              id="comp-segments-${i}"
              class="min-h-[140px] max-h-[220px] overflow-y-auto rounded-xl border border-[#ebebeb] bg-[#fafafa] p-3 font-mono text-xs leading-relaxed text-[#171717] break-words"
            >
              <span class="text-[#888888] italic text-[11px]">Tokenizing…</span>
            </div>
          </div>

          <div>
            <span class="block mb-1 text-[10px] font-mono uppercase font-semibold text-[#888888]">Token IDs</span>
            <div
              id="comp-ids-${i}"
              class="min-h-[90px] max-h-[160px] overflow-y-auto rounded-xl border border-[#ebebeb] bg-[#fafafa] p-2.5 font-mono text-[11px] flex flex-wrap gap-1 content-start"
            >
              <span class="text-[#888888] italic text-[11px]">IDs…</span>
            </div>
          </div>
        </section>
      `;
    });

    this.compareModelsGrid.innerHTML = gridHtml;

    // Attach card event listeners
    this.compareModelsGrid.querySelectorAll(".change-compare-model-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const idx = parseInt((e.currentTarget as HTMLElement).dataset.compareIdx || "0", 10);
        this.compareTargetIndex = idx;
        this.openModelModal();
      });
    });

    this.compareModelsGrid.querySelectorAll(".remove-compare-model-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const idx = parseInt((e.currentTarget as HTMLElement).dataset.compareIdx || "0", 10);
        this.removeCompareModel(idx);
      });
    });

    // Tokenize each model asynchronously in parallel
    const summaryData: { model: string; count: number }[] = [];

    await Promise.all(
      this.compareModels.map(async (model, idx) => {
        try {
          const tokenizer = await createTokenizer(model);
          const result = tokenizer.tokenize(textToTokenize);
          summaryData[idx] = { model, count: result.count };

          const countEl = document.getElementById(`comp-tokens-${idx}`);
          if (countEl) countEl.textContent = result.count.toLocaleString();

          const segEl = document.getElementById(`comp-segments-${idx}`);
          const idsEl = document.getElementById(`comp-ids-${idx}`);

          if (result.segments && result.segments.length > 0) {
            if (segEl) {
              segEl.innerHTML = result.segments
                .map((seg, sIdx) => {
                  const displayText = this.showWhitespace ? this.encodeWhitespace(seg.text) : seg.text;
                  return `<span class="token-segment token-c-${sIdx % 16}">${this.escapeHtml(displayText)}</span>`;
                })
                .join("");
            }

            if (idsEl) {
              let idsHtml = "";
              result.segments.forEach((seg) => {
                seg.tokens.forEach((t) => {
                  idsHtml += `<span class="token-id-chip">${t.id}</span>`;
                });
              });
              idsEl.innerHTML = idsHtml;
            }
          } else {
            if (segEl) segEl.innerHTML = `<span class="text-[#888888] italic text-[11px]">No text to tokenize</span>`;
            if (idsEl) idsEl.innerHTML = `<span class="text-[#888888] italic text-[11px]">No tokens</span>`;
          }
        } catch (err: any) {
          console.error(`Compare tokenization failed for ${model}`, err);
          summaryData[idx] = { model, count: 0 };
          const segEl = document.getElementById(`comp-segments-${idx}`);
          if (segEl) segEl.innerHTML = `<span class="text-red-500 italic text-[11px]">Error loading tokenizer</span>`;
        }
      })
    );

    // Update top summary bar
    if (this.compareSummaryBadges) {
      this.compareSummaryBadges.innerHTML = summaryData
        .filter(Boolean)
        .map(
          (d) => `
            <span class="inline-flex items-center gap-1.5 rounded-lg border border-[#ebebeb] bg-[#fafafa] px-2.5 py-1 text-xs font-mono">
              <span class="font-semibold text-[#171717]">${this.escapeHtml(d.model)}:</span>
              <span class="font-bold text-emerald-600">${d.count} tokens</span>
            </span>
          `
        )
        .join("");
    }
  }

  private updateStats(text: string, result: TokenizerResult) {
    const tokenCount = result.count;
    const charCount = text.length;
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    const bytes = new TextEncoder().encode(text).length;

    if (this.statTokenCount) this.statTokenCount.textContent = tokenCount.toLocaleString();
    if (this.statCharCount) this.statCharCount.textContent = charCount.toLocaleString();
    if (this.statWordCount) this.statWordCount.textContent = words.toLocaleString();
    if (this.statByteCount) this.statByteCount.textContent = bytes.toLocaleString();
  }

  private encodeWhitespace(str: string): string {
    let result = str;
    result = result.replaceAll(" ", "⋅");
    result = result.replaceAll("\t", "→");
    result = result.replaceAll("\n", "↵\n");
    return result;
  }

  private renderTokenVisuals() {
    if (!this.currentResult || !this.currentResult.segments || this.currentResult.segments.length === 0) {
      if (this.tokenSegmentsDisplay) {
        this.tokenSegmentsDisplay.innerHTML = `<span class="text-[#888888] italic">Token segments will appear here as you type…</span>`;
      }
      if (this.tokenIdsDisplay) {
        this.tokenIdsDisplay.innerHTML = `<span class="text-[#888888] italic">Numeric token IDs…</span>`;
      }
      return;
    }

    const segments = this.currentResult.segments;

    let segmentsHtml = "";
    segments.forEach((seg, idx) => {
      const colorClass = `token-c-${idx % 16}`;
      const displayText = this.showWhitespace ? this.encodeWhitespace(seg.text) : seg.text;
      const safeText = this.escapeHtml(displayText);
      segmentsHtml += `<span class="token-segment ${colorClass}" data-segment-idx="${idx}">${safeText}</span>`;
    });
    this.tokenSegmentsDisplay.innerHTML = segmentsHtml;

    let idsHtml = "";
    segments.forEach((seg, segIdx) => {
      seg.tokens.forEach((t) => {
        idsHtml += `<span class="token-id-chip" data-segment-idx="${segIdx}" data-token-id="${t.id}">${t.id}</span>`;
      });
    });
    this.tokenIdsDisplay.innerHTML = idsHtml;

    this.tokenSegmentsDisplay.querySelectorAll(".token-segment").forEach((el) => {
      el.addEventListener("mouseenter", (e) => {
        const segIdx = parseInt((e.currentTarget as HTMLElement).dataset.segmentIdx || "-1", 10);
        this.highlightSegment(segIdx);
      });
      el.addEventListener("mouseleave", () => {
        this.clearHighlight();
      });
    });

    this.tokenIdsDisplay.querySelectorAll(".token-id-chip").forEach((el) => {
      el.addEventListener("mouseenter", (e) => {
        const segIdx = parseInt((e.currentTarget as HTMLElement).dataset.segmentIdx || "-1", 10);
        this.highlightSegment(segIdx);
      });
      el.addEventListener("mouseleave", () => {
        this.clearHighlight();
      });
    });
  }

  private highlightSegment(segIdx: number) {
    if (segIdx < 0 || !this.currentResult?.segments?.[segIdx]) return;
    const seg = this.currentResult.segments[segIdx];

    this.tokenSegmentsDisplay.querySelectorAll(".token-segment").forEach((el) => {
      const idx = parseInt((el as HTMLElement).dataset.segmentIdx || "-1", 10);
      el.classList.toggle("is-active", idx === segIdx);
    });

    this.tokenIdsDisplay.querySelectorAll(".token-id-chip").forEach((el) => {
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
    this.tokenSegmentsDisplay.querySelectorAll(".token-segment").forEach((el) => {
      el.classList.remove("is-active");
    });
    this.tokenIdsDisplay.querySelectorAll(".token-id-chip").forEach((el) => {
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
            placeholder="Message content…"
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

  private escapeHtml(str: string): string {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  private showToast(msg: string) {
    let toast = document.getElementById("tokenmatrix-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "tokenmatrix-toast";
      toast.className = "fixed bottom-6 right-6 z-50 rounded-xl bg-[#171717] px-4 py-2.5 text-xs font-semibold text-white shadow-2xl transition-all duration-300 transform translate-y-12 opacity-0";
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.remove("translate-y-12", "opacity-0");
    toast.classList.add("translate-y-0", "opacity-100");
    setTimeout(() => {
      toast?.classList.remove("translate-y-0", "opacity-100");
      toast?.classList.add("translate-y-12", "opacity-0");
    }, 2500);
  }
}

function initTokenMatrix() {
  new TokenMatrixApp();
}

if (typeof window !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initTokenMatrix);
  } else {
    initTokenMatrix();
  }
}
