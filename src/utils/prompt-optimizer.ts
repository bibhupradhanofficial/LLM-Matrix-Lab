// src/utils/prompt-optimizer.ts

export interface OptimizationIssue {
  id: string;
  category: "whitespace" | "punctuation" | "unicode" | "syntax";
  title: string;
  description: string;
  occurrences: number;
  estimatedTokenSavings: number;
}

export interface OptimizationRuleOptions {
  trimWhitespace?: boolean;
  normalizeSpaces?: boolean;
  collapseNewlines?: boolean;
  convertSmartQuotes?: boolean;
  removeRedundantPunctuation?: boolean;
}

export interface OptimizationResult {
  originalText: string;
  optimizedText: string;
  originalCharCount: number;
  optimizedCharCount: number;
  originalByteCount: number;
  optimizedByteCount: number;
  rulesApplied: string[];
  issues: OptimizationIssue[];
}

export interface FormatBenchmark {
  format: "json" | "yaml" | "markdown" | "xml";
  label: string;
  text: string;
  charCount: number;
  byteCount: number;
  tokenCount: number;
  efficiencyRatio: number;
}

/**
 * Analyzes prompt text for token waste and efficiency issues.
 */
export function analyzePromptEfficiency(text: string): {
  score: number;
  issues: OptimizationIssue[];
} {
  const issues: OptimizationIssue[] = [];

  if (!text || text.trim().length === 0) {
    return { score: 100, issues: [] };
  }

  // 1. Whitespace padding and trailing spaces
  const trailingSpacesMatches = text.match(/[ \t]+$/gm) || [];
  const excessSpacesMatches = text.match(/ {2,}/g) || [];
  const totalWhitespaceCount = trailingSpacesMatches.length + excessSpacesMatches.length;
  if (totalWhitespaceCount > 0) {
    issues.push({
      id: "excess-whitespace",
      category: "whitespace",
      title: "Excess Whitespace",
      description: `Found ${totalWhitespaceCount} instance(s) of trailing or consecutive spaces that increase token count unnecessarily.`,
      occurrences: totalWhitespaceCount,
      estimatedTokenSavings: Math.ceil(totalWhitespaceCount * 0.7),
    });
  }

  // 2. Consecutive Newlines (>2)
  const newlineMatches = text.match(/\n{3,}/g) || [];
  if (newlineMatches.length > 0) {
    const extraLines = newlineMatches.reduce((acc, curr) => acc + (curr.length - 2), 0);
    issues.push({
      id: "excess-newlines",
      category: "whitespace",
      title: "Consecutive Empty Lines",
      description: `Found ${newlineMatches.length} block(s) with 3+ consecutive line breaks.`,
      occurrences: newlineMatches.length,
      estimatedTokenSavings: extraLines,
    });
  }

  // 3. Smart Quotes & Fancy Unicode Characters
  const smartQuotesMatches = text.match(/[“”‘’]/g) || [];
  if (smartQuotesMatches.length > 0) {
    issues.push({
      id: "smart-quotes",
      category: "unicode",
      title: "Smart Quotes & Unicode Punctuation",
      description: `Found ${smartQuotesMatches.length} smart quote(s) which consume multi-byte UTF-8 sequences.`,
      occurrences: smartQuotesMatches.length,
      estimatedTokenSavings: Math.ceil(smartQuotesMatches.length * 0.5),
    });
  }

  // 4. Repeated Punctuation (!!!, ???, ...)
  const repeatedPunctuationMatches = text.match(/(!{2,}|\?{2,}|,{2,})/g) || [];
  if (repeatedPunctuationMatches.length > 0) {
    issues.push({
      id: "repeated-punctuation",
      category: "punctuation",
      title: "Repeated Punctuation",
      description: `Found ${repeatedPunctuationMatches.length} repeated punctuation cluster(s) (e.g. '!!', '??').`,
      occurrences: repeatedPunctuationMatches.length,
      estimatedTokenSavings: repeatedPunctuationMatches.length,
    });
  }

  // Calculate overall score (100 - penalties)
  const totalPenalties = issues.reduce((acc, issue) => acc + issue.occurrences * 3, 0);
  const score = Math.max(0, Math.min(100, 100 - totalPenalties));

  return { score, issues };
}

/**
 * Applies optimization rules to clean prompt text and minimize token waste.
 */
export function optimizePromptText(
  text: string,
  options: OptimizationRuleOptions = {
    trimWhitespace: true,
    normalizeSpaces: true,
    collapseNewlines: true,
    convertSmartQuotes: true,
    removeRedundantPunctuation: false,
  }
): OptimizationResult {
  if (!text) {
    return {
      originalText: "",
      optimizedText: "",
      originalCharCount: 0,
      optimizedCharCount: 0,
      originalByteCount: 0,
      optimizedByteCount: 0,
      rulesApplied: [],
      issues: [],
    };
  }

  const { issues } = analyzePromptEfficiency(text);
  const rulesApplied: string[] = [];
  let result = text;

  // Rule 1: Convert Smart Quotes
  if (options.convertSmartQuotes) {
    const prev = result;
    result = result.replace(/[“”]/g, '"').replace(/[‘’]/g, "'");
    if (result !== prev) {
      rulesApplied.push("Converted smart quotes to ASCII");
    }
  }

  // Rule 2: Trim Whitespace per line & overall
  if (options.trimWhitespace) {
    const prev = result;
    result = result
      .split("\n")
      .map((line) => line.trimEnd())
      .join("\n")
      .trim();
    if (result !== prev) {
      rulesApplied.push("Trimmed trailing whitespace");
    }
  }

  // Rule 3: Normalize Multiple Spaces
  if (options.normalizeSpaces) {
    const prev = result;
    const lines = result.split("\n");
    let inCodeBlock = false;
    result = lines
      .map((line) => {
        if (line.trim().startsWith("```")) {
          inCodeBlock = !inCodeBlock;
          return line;
        }
        if (inCodeBlock) return line;
        return line.replace(/ {2,}/g, " ");
      })
      .join("\n");
    if (result !== prev) {
      rulesApplied.push("Normalized consecutive spaces");
    }
  }

  // Rule 4: Collapse Newlines
  if (options.collapseNewlines) {
    const prev = result;
    result = result.replace(/\n{3,}/g, "\n\n");
    if (result !== prev) {
      rulesApplied.push("Collapsed 3+ consecutive line breaks to 2");
    }
  }

  // Rule 5: Remove Redundant Punctuation
  if (options.removeRedundantPunctuation) {
    const prev = result;
    result = result
      .replace(/!{2,}/g, "!")
      .replace(/\?{2,}/g, "?")
      .replace(/,{2,}/g, ",");
    if (result !== prev) {
      rulesApplied.push("Simplified repeated punctuation");
    }
  }

  const encoder = new TextEncoder();

  return {
    originalText: text,
    optimizedText: result,
    originalCharCount: text.length,
    optimizedCharCount: result.length,
    originalByteCount: encoder.encode(text).length,
    optimizedByteCount: encoder.encode(result).length,
    rulesApplied,
    issues,
  };
}

/**
 * Takes sample data and benchmarks equivalent representations in JSON, YAML, Markdown, and XML.
 */
export function generateFormatBenchmarks(
  sampleData?: Record<string, any>
): {
  json: string;
  yaml: string;
  markdown: string;
  xml: string;
} {
  const data = sampleData || {
    user: {
      id: "usr_94821",
      name: "Alex Rivera",
      role: "Lead Engineer",
      status: "active",
    },
    task: {
      title: "Optimize Prompt Tokens",
      priority: "high",
      tags: ["performance", "llm", "cost"],
    },
    metrics: {
      targetSavingsPercent: 25,
      maxLatencyMs: 150,
    },
  };

  const jsonStr = JSON.stringify(data, null, 2);

  function toYaml(obj: any, indent = 0): string {
    const spacing = " ".repeat(indent);
    let str = "";
    for (const [key, value] of Object.entries(obj)) {
      if (Array.isArray(value)) {
        str += `${spacing}${key}:\n`;
        value.forEach((item) => {
          str += `${spacing}  - ${item}\n`;
        });
      } else if (typeof value === "object" && value !== null) {
        str += `${spacing}${key}:\n${toYaml(value, indent + 2)}`;
      } else {
        str += `${spacing}${key}: ${value}\n`;
      }
    }
    return str.trimEnd();
  }

  function toMarkdown(obj: any, headingLevel = 2): string {
    let str = "";
    for (const [key, value] of Object.entries(obj)) {
      const formattedKey = key
        .replace(/([A-Z])/g, " $1")
        .replace(/^./, (s) => s.toUpperCase());
      if (typeof value === "object" && value !== null && !Array.isArray(value)) {
        str += `${"#".repeat(headingLevel)} ${formattedKey}\n\n`;
        str += toMarkdown(value, headingLevel + 1);
      } else if (Array.isArray(value)) {
        str += `**${formattedKey}**: ${value.join(", ")}\n\n`;
      } else {
        str += `- **${formattedKey}**: ${value}\n`;
      }
    }
    return str + "\n";
  }

  function toXml(obj: any, rootName = "data", indent = 0): string {
    const spacing = " ".repeat(indent);
    let str = `${spacing}<${rootName}>\n`;
    for (const [key, value] of Object.entries(obj)) {
      if (Array.isArray(value)) {
        str += `${spacing}  <${key}>\n`;
        value.forEach((item) => {
          str += `${spacing}    <item>${item}</item>\n`;
        });
        str += `${spacing}  </${key}>\n`;
      } else if (typeof value === "object" && value !== null) {
        str += toXml(value, key, indent + 2);
      } else {
        str += `${spacing}  <${key}>${value}</${key}>\n`;
      }
    }
    str += `${spacing}</${rootName}>\n`;
    return str;
  }

  return {
    json: jsonStr,
    yaml: toYaml(data),
    markdown: toMarkdown(data).trim(),
    xml: toXml(data).trim(),
  };
}
