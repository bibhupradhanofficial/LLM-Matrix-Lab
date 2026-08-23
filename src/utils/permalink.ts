// src/utils/permalink.ts
// Handles URL permalink encoding, decoding, state restoration, and clipboard feedback

export interface PermalinkState {
  model: string;
  mode: "raw" | "chat";
  prompt: string;
  showWhitespace?: boolean;
}

/**
 * Encodes tokenizer state into a shareable URL permalink query string
 */
export function encodePermalinkState(state: PermalinkState): string {
  const params = new URLSearchParams();
  params.set("model", state.model);
  params.set("mode", state.mode);
  if (state.showWhitespace) {
    params.set("ws", "1");
  }

  // Use standard URI encoding for concise prompts, Base64 for longer texts
  if (state.prompt.length <= 300) {
    params.set("prompt", state.prompt);
  } else {
    try {
      // Safe UTF-8 Base64 encoding
      const utf8Bytes = new TextEncoder().encode(state.prompt);
      let binary = "";
      for (let i = 0; i < utf8Bytes.length; i++) {
        binary += String.fromCharCode(utf8Bytes[i]);
      }
      params.set("p64", btoa(binary));
    } catch {
      params.set("prompt", state.prompt);
    }
  }

  const url = new URL(window.location.href);
  url.search = params.toString();
  return url.toString();
}

/**
 * Decodes URL search parameters into a tokenizer state object
 */
export function decodePermalinkState(): PermalinkState | null {
  if (typeof window === "undefined") return null;

  const params = new URLSearchParams(window.location.search);
  const model = params.get("model");
  const modeParam = params.get("mode");
  const wsParam = params.get("ws");
  const promptParam = params.get("prompt");
  const p64Param = params.get("p64");

  if (!model && !promptParam && !p64Param) {
    return null;
  }

  let prompt = "";
  if (p64Param) {
    try {
      const binary = atob(p64Param);
      const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
      prompt = new TextDecoder().decode(bytes);
    } catch {
      prompt = promptParam || "";
    }
  } else if (promptParam !== null) {
    prompt = promptParam;
  }

  const mode = modeParam === "chat" ? "chat" : "raw";
  const showWhitespace = wsParam === "1";

  return {
    model: model || "gpt-4o",
    mode,
    prompt,
    showWhitespace,
  };
}

/**
 * Displays a styled toast notification adhere to DESIGN.md
 */
export function showToast(message: string, durationMs: number = 2500): void {
  if (typeof document === "undefined") return;

  const existingToast = document.getElementById("tokenscope-toast");
  if (existingToast) {
    existingToast.remove();
  }

  const toast = document.createElement("div");
  toast.id = "tokenscope-toast";
  toast.className =
    "fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-xl border border-[#ebebeb] bg-[#171717] px-4 py-3 text-xs font-mono font-medium text-white shadow-2xl transition-all duration-300 transform translate-y-2 opacity-0 animate-toast-in";
  
  toast.innerHTML = `
    <span class="flex h-2 w-2 rounded-full bg-emerald-400"></span>
    <span>${escapeHtml(message)}</span>
  `;

  document.body.appendChild(toast);

  // Trigger smooth enter animation
  requestAnimationFrame(() => {
    toast.classList.remove("translate-y-2", "opacity-0");
  });

  setTimeout(() => {
    toast.classList.add("translate-y-2", "opacity-0");
    setTimeout(() => {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 300);
  }, durationMs);
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
