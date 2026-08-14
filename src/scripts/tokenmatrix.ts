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

  constructor() {
    this.initDOM();
    this.initInitialState();
    this.attachEventListeners();
    this.loadModel(this.currentModel);
  }

  private initDOM() {
    this.rawTextInput = document.getElementById("raw-text-input") as HTMLTextAreaElement;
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
  }

  private initInitialState() {
    const params = new URLSearchParams(window.location.search);
    const modelParam = params.get("model");
    if (modelParam && isValidOption(modelParam)) {
      this.currentModel = modelParam;
    }

    this.rawText = SAMPLES.multilingual;
    if (this.rawTextInput) {
      this.rawTextInput.value = this.rawText;
    }

    this.updateModelLabels();
    this.renderChatMessages();
  }

  private updateModelLabels() {
    if (this.currentModelDisplay) this.currentModelDisplay.textContent = this.currentModel;
    if (this.headerModelName) this.headerModelName.textContent = this.currentModel;
  }

  private attachEventListeners() {
    // Textarea input
    this.rawTextInput?.addEventListener("input", () => {
      this.rawText = this.rawTextInput.value;
      this.scheduleTokenize();
    });

    // Mode tabs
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
      this.chatMessages = [{ id: Date.now().toString(), role: "user", name: "", content: "" }];
      this.renderChatMessages();
      this.tokenizeCurrent();
    });

    // Trim / format button
    document.getElementById("format-prompt-btn")?.addEventListener("click", () => {
      if (this.currentMode === "raw") {
        this.rawText = this.rawText.trim();
        if (this.rawTextInput) this.rawTextInput.value = this.rawText;
        this.scheduleTokenize();
      }
    });

    // Copy Prompt Button
    document.getElementById("copy-input-btn")?.addEventListener("click", () => {
      const textToCopy = this.currentMode === "raw" ? this.rawText : this.buildChatString();
      navigator.clipboard.writeText(textToCopy);
      this.showToast("Prompt copied to clipboard!");
    });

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
    const openModal = () => this.openModelModal();
    document.getElementById("header-model-trigger")?.addEventListener("click", openModal);
    document.getElementById("workbench-model-btn")?.addEventListener("click", openModal);

    // Modal Close
    this.modelModalBackdrop?.addEventListener("click", () => this.closeModelModal());

    // Keyboard Shortcuts
    document.addEventListener("keydown", (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        this.openModelModal();
      } else if (e.key === "Escape" && !this.modelModal.classList.contains("hidden")) {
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
          this.changeModel(model);
          this.closeModelModal();
        }
      });
    });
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

    // Category group headers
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

    // Update query params without reload
    const url = new URL(window.location.href);
    url.searchParams.set("model", model);
    window.history.pushState({}, "", url.toString());

    await this.loadModel(model);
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
      this.tabRawBtn.classList.add("bg-white", "text-[#171717]", "font-semibold", "shadow-sm");
      this.tabRawBtn.classList.remove("text-[#666666]", "font-medium");
      this.tabChatBtn.classList.remove("bg-white", "text-[#171717]", "font-semibold", "shadow-sm");
      this.tabChatBtn.classList.add("text-[#666666]", "font-medium");
      this.rawInputContainer.classList.remove("hidden");
      this.rawInputContainer.classList.add("flex");
      this.chatInputContainer.classList.add("hidden");
      this.chatInputContainer.classList.remove("flex");
    } else {
      this.tabChatBtn.classList.add("bg-white", "text-[#171717]", "font-semibold", "shadow-sm");
      this.tabChatBtn.classList.remove("text-[#666666]", "font-medium");
      this.tabRawBtn.classList.remove("bg-white", "text-[#171717]", "font-semibold", "shadow-sm");
      this.tabRawBtn.classList.add("text-[#666666]", "font-medium");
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
    if (!this.currentTokenizer) return;

    const textToTokenize = this.currentMode === "raw" ? this.rawText : this.buildChatString();

    try {
      this.currentResult = this.currentTokenizer.tokenize(textToTokenize);
      this.updateStats(textToTokenize, this.currentResult);
      this.renderTokenVisuals();
    } catch (err: any) {
      console.error("Tokenization error", err);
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

    // Render Text Segments
    let segmentsHtml = "";
    segments.forEach((seg, idx) => {
      const colorClass = `token-c-${idx % 16}`;
      const displayText = this.showWhitespace ? this.encodeWhitespace(seg.text) : seg.text;
      const safeText = this.escapeHtml(displayText);
      segmentsHtml += `<span class="token-segment ${colorClass}" data-segment-idx="${idx}">${safeText}</span>`;
    });
    this.tokenSegmentsDisplay.innerHTML = segmentsHtml;

    // Render Token ID Chips
    let idsHtml = "";
    segments.forEach((seg, segIdx) => {
      seg.tokens.forEach((t) => {
        idsHtml += `<span class="token-id-chip" data-segment-idx="${segIdx}" data-token-id="${t.id}">${t.id}</span>`;
      });
    });
    this.tokenIdsDisplay.innerHTML = idsHtml;

    // Attach Hover Synchronization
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

    // Highlight segments
    this.tokenSegmentsDisplay.querySelectorAll(".token-segment").forEach((el) => {
      const idx = parseInt((el as HTMLElement).dataset.segmentIdx || "-1", 10);
      el.classList.toggle("is-active", idx === segIdx);
    });

    // Highlight chips
    this.tokenIdsDisplay.querySelectorAll(".token-id-chip").forEach((el) => {
      const idx = parseInt((el as HTMLElement).dataset.segmentIdx || "-1", 10);
      el.classList.toggle("is-active", idx === segIdx);
    });

    // Update active hover info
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

    // Attach row event listeners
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

// Instantiate on client safely handling both early and deferred execution
if (typeof window !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initTokenMatrix);
  } else {
    initTokenMatrix();
  }
}
