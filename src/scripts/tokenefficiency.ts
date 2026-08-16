// src/scripts/tokenefficiency.ts
import { createTokenizer } from "~/models/tokenizer";
import {
  analyzePromptEfficiency,
  optimizePromptText,
  generateFormatBenchmarks,
} from "~/utils/prompt-optimizer";

const SAMPLES = {
  verbose: `You are an expert, highly knowledgeable, and extremely helpful AI assistant.   
Your goal is to answer the user's questions in a clear, concise, and structured manner.  
  
Please adhere to the following rules:  
1. Be polite and professional.  
2. Provide step-by-step reasoning where appropriate.  
3. Do not invent information.  
  
If you do not know the answer, simply say “I do not know.”`,

  whitespace: `System Prompt Configuration:   
  - Model Name: “GPT-4o”   
  - Role: “Data Assistant”  
  
  
  Task Instructions:   
  1. Analyze input stream.    
  2. Compute token counts.   
  3. Output clean JSON.   `,

  json: `{
  "user": {
    "id": "usr_94821",
    "name": "Alex Rivera",
    "role": "Lead Engineer",
    "status": "active"
  },
  "task": {
    "title": "Optimize Prompt Tokens",
    "priority": "high",
    "tags": ["performance", "llm", "cost"]
  },
  "metrics": {
    "targetSavingsPercent": 25,
    "maxLatencyMs": 150
  }
}`,
};

let currentModel = "gpt-4o";
let activeTab: "diff" | "benchmarks" = "diff";

document.addEventListener("DOMContentLoaded", () => {
  initEfficiencyWorkbench();
});

document.addEventListener("astro:page-load", () => {
  initEfficiencyWorkbench();
});

function initEfficiencyWorkbench() {
  const textarea = document.getElementById("eff-prompt-textarea") as HTMLTextAreaElement | null;
  if (!textarea) return;

  const modelSelect = document.getElementById("eff-model-select") as HTMLSelectElement | null;
  const clearBtn = document.getElementById("eff-clear-btn") as HTMLButtonElement | null;
  const sampleBtn = document.getElementById("eff-sample-btn") as HTMLButtonElement | null;
  const sampleMenu = document.getElementById("eff-sample-menu");
  const rulesBtn = document.getElementById("eff-rules-dropdown-btn") as HTMLButtonElement | null;
  const rulesMenu = document.getElementById("eff-rules-menu");
  const copyBtn = document.getElementById("copy-optimized-btn") as HTMLButtonElement | null;

  const tabDiffBtn = document.getElementById("eff-tab-diff-btn");
  const tabBenchBtn = document.getElementById("eff-tab-bench-btn");
  const tabDiffContent = document.getElementById("eff-tab-diff-content");
  const tabBenchContent = document.getElementById("eff-tab-bench-content");

  // Load default sample if textarea is empty
  if (!textarea.value) {
    textarea.value = SAMPLES.verbose;
  }

  // Model Select Change
  if (modelSelect) {
    modelSelect.addEventListener("change", () => {
      currentModel = modelSelect.value;
      updateAnalysis();
    });
  }

  // Textarea Input
  textarea.addEventListener("input", () => {
    updateAnalysis();
  });

  // Tab Switcher
  if (tabDiffBtn && tabBenchBtn && tabDiffContent && tabBenchContent) {
    tabDiffBtn.addEventListener("click", () => {
      activeTab = "diff";
      tabDiffBtn.className =
        "eff-tab-btn rounded-lg bg-white px-3 py-1 text-xs font-semibold text-[#171717] shadow-sm transition-all";
      tabBenchBtn.className =
        "eff-tab-btn rounded-lg px-3 py-1 text-xs font-medium text-[#666666] hover:text-[#171717] transition-all";
      tabDiffContent.classList.remove("hidden");
      tabBenchContent.classList.add("hidden");
      updateAnalysis();
    });

    tabBenchBtn.addEventListener("click", () => {
      activeTab = "benchmarks";
      tabBenchBtn.className =
        "eff-tab-btn rounded-lg bg-white px-3 py-1 text-xs font-semibold text-[#171717] shadow-sm transition-all";
      tabDiffBtn.className =
        "eff-tab-btn rounded-lg px-3 py-1 text-xs font-medium text-[#666666] hover:text-[#171717] transition-all";
      tabBenchContent.classList.remove("hidden");
      tabDiffContent.classList.add("hidden");
      updateAnalysis();
    });
  }

  // Dropdown Toggles
  if (sampleBtn && sampleMenu) {
    sampleBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      sampleMenu.classList.toggle("hidden");
      rulesMenu?.classList.add("hidden");
    });
  }

  if (rulesBtn && rulesMenu) {
    rulesBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      rulesMenu.classList.toggle("hidden");
      sampleMenu?.classList.add("hidden");
    });
  }

  document.addEventListener("click", () => {
    sampleMenu?.classList.add("hidden");
    rulesMenu?.classList.add("hidden");
  });

  // Sample Items
  document.querySelectorAll(".eff-sample-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      const sampleKey = btn.getAttribute("data-sample") as keyof typeof SAMPLES;
      if (sampleKey && SAMPLES[sampleKey]) {
        textarea.value = SAMPLES[sampleKey];
        updateAnalysis();
      }
    });
  });

  // Rule Checkbox Changes
  [
    "rule-trim-whitespace",
    "rule-normalize-spaces",
    "rule-collapse-newlines",
    "rule-smart-quotes",
    "rule-redundant-punct",
  ].forEach((id) => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener("change", () => updateAnalysis());
    }
  });

  // Clear Button
  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      textarea.value = "";
      updateAnalysis();
    });
  }

  // Copy Optimized Button
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const optEl = document.getElementById("diff-optimized-content");
      const labelEl = document.getElementById("copy-opt-label");
      if (optEl && labelEl) {
        const textToCopy = optEl.textContent || "";
        await navigator.clipboard.writeText(textToCopy);
        const originalText = labelEl.textContent;
        labelEl.textContent = "Copied!";
        setTimeout(() => {
          labelEl.textContent = originalText;
        }, 2000);
      }
    });
  }

  // Initial calculation
  updateAnalysis();
}

async function updateAnalysis() {
  const textarea = document.getElementById("eff-prompt-textarea") as HTMLTextAreaElement | null;
  if (!textarea) return;

  const rawText = textarea.value;

  // Counter
  const charCounter = document.getElementById("eff-input-counter");
  if (charCounter) {
    charCounter.textContent = `${rawText.length} characters`;
  }

  // Read Rule Options
  const trimWhitespace = (document.getElementById("rule-trim-whitespace") as HTMLInputElement)?.checked ?? true;
  const normalizeSpaces = (document.getElementById("rule-normalize-spaces") as HTMLInputElement)?.checked ?? true;
  const collapseNewlines = (document.getElementById("rule-collapse-newlines") as HTMLInputElement)?.checked ?? true;
  const convertSmartQuotes = (document.getElementById("rule-smart-quotes") as HTMLInputElement)?.checked ?? true;
  const removeRedundantPunctuation = (document.getElementById("rule-redundant-punct") as HTMLInputElement)?.checked ?? false;

  const optResult = optimizePromptText(rawText, {
    trimWhitespace,
    normalizeSpaces,
    collapseNewlines,
    convertSmartQuotes,
    removeRedundantPunctuation,
  });

  const { score, issues } = analyzePromptEfficiency(rawText);

  // Calculate Token Counts via Tokenizer
  let origTokenCount = 0;
  let optTokenCount = 0;

  try {
    const tokenizer = await createTokenizer(currentModel);
    origTokenCount = rawText ? tokenizer.tokenize(rawText).count : 0;
    optTokenCount = optResult.optimizedText ? tokenizer.tokenize(optResult.optimizedText).count : 0;
  } catch (err) {
    console.warn("Tokenizer calculation fallback", err);
    origTokenCount = Math.ceil(rawText.length / 4);
    optTokenCount = Math.ceil(optResult.optimizedText.length / 4);
  }

  const tokenSavings = Math.max(0, origTokenCount - optTokenCount);
  const savingsPct = origTokenCount > 0 ? ((tokenSavings / origTokenCount) * 100).toFixed(1) : "0.0";

  // Update Score UI
  const scoreValEl = document.getElementById("efficiency-score-val");
  const scoreLabelEl = document.getElementById("efficiency-score-label");
  const scoreCircle = document.getElementById("efficiency-score-circle");

  if (scoreValEl) scoreValEl.textContent = `${score}`;
  if (scoreLabelEl) {
    if (score >= 90) {
      scoreLabelEl.textContent = "Clean text — minimal token waste detected.";
    } else if (score >= 70) {
      scoreLabelEl.textContent = "Moderate optimization potential found.";
    } else {
      scoreLabelEl.textContent = "High token waste! Optimization recommended.";
    }
  }

  if (scoreCircle) {
    if (score >= 90) {
      scoreCircle.className = "flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500 text-white font-mono text-lg font-bold shadow-sm transition-transform hover:scale-105";
    } else if (score >= 70) {
      scoreCircle.className = "flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500 text-white font-mono text-lg font-bold shadow-sm transition-transform hover:scale-105";
    } else {
      scoreCircle.className = "flex h-12 w-12 items-center justify-center rounded-2xl bg-red-500 text-white font-mono text-lg font-bold shadow-sm transition-transform hover:scale-105";
    }
  }

  // Update Stat Chips
  const origTokensEl = document.getElementById("diff-stat-orig-tokens");
  const optTokensEl = document.getElementById("diff-stat-opt-tokens");
  const savingsEl = document.getElementById("diff-stat-savings");

  if (origTokensEl) origTokensEl.textContent = `${origTokenCount}`;
  if (optTokensEl) optTokensEl.textContent = `${optTokenCount}`;
  if (savingsEl) savingsEl.textContent = `↓ ${savingsPct}% Tokens Saved (${tokenSavings} tokens)`;

  // Update Diff Content Views
  const origContentEl = document.getElementById("diff-original-content");
  const optContentEl = document.getElementById("diff-optimized-content");
  const origMetaEl = document.getElementById("orig-meta-info");

  if (origMetaEl) {
    origMetaEl.textContent = `${optResult.originalCharCount} chars · ${optResult.originalByteCount} bytes`;
  }

  if (origContentEl) {
    origContentEl.textContent = rawText || "Input prompt to inspect diff…";
  }

  if (optContentEl) {
    optContentEl.textContent = optResult.optimizedText || "Optimized output will appear here…";
  }

  // Update Issues List
  const issuesListEl = document.getElementById("detected-issues-list");
  if (issuesListEl) {
    if (issues.length === 0) {
      issuesListEl.innerHTML = `<p class="text-emerald-600 font-semibold">✓ No token waste detected in input text.</p>`;
    } else {
      issuesListEl.innerHTML = issues
        .map(
          (issue) => `
        <div class="flex items-center justify-between p-2 rounded-lg bg-[#fafafa] border border-[#ebebeb]">
          <div class="flex items-center gap-2">
            <span class="h-2 w-2 rounded-full ${issue.category === "unicode" ? "bg-purple-500" : "bg-amber-500"}"></span>
            <span class="font-semibold text-[#171717]">${issue.title}</span>
          </div>
          <span class="text-amber-700 font-bold">~${issue.estimatedTokenSavings} token(s) saved</span>
        </div>`
        )
        .join("");
    }
  }

  // Update Applied Rules List
  const rulesListEl = document.getElementById("applied-rules-list");
  if (rulesListEl) {
    if (optResult.rulesApplied.length === 0) {
      rulesListEl.innerHTML = `<p class="text-[#888888] italic">No modifications needed — prompt already clean.</p>`;
    } else {
      rulesListEl.innerHTML = optResult.rulesApplied
        .map(
          (rule) => `
        <div class="flex items-center gap-2 p-2 rounded-lg bg-emerald-50 border border-emerald-500/20 text-emerald-700">
          <span>✓</span>
          <span class="font-medium">${rule}</span>
        </div>`
        )
        .join("");
    }
  }

  // If active tab is Benchmarks, update data format cards
  if (activeTab === "benchmarks") {
    updateBenchmarks();
  }
}

async function updateBenchmarks() {
  const benchmarks = generateFormatBenchmarks();
  const formats: Array<keyof typeof benchmarks> = ["json", "yaml", "markdown", "xml"];

  for (const fmt of formats) {
    const codeEl = document.getElementById(`bench-code-${fmt}`);
    const tokenBadge = document.getElementById(`bench-token-${fmt}`);
    if (codeEl) {
      codeEl.textContent = benchmarks[fmt];
    }
    if (tokenBadge) {
      try {
        const tokenizer = await createTokenizer(currentModel);
        const count = tokenizer.tokenize(benchmarks[fmt]).count;
        tokenBadge.textContent = `${count} Tokens`;
      } catch {
        tokenBadge.textContent = `${Math.ceil(benchmarks[fmt].length / 4)} Tokens`;
      }
    }
  }
}
