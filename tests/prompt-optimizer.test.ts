import { describe, test, expect } from "vitest";
import {
  analyzePromptEfficiency,
  optimizePromptText,
  generateFormatBenchmarks,
} from "../src/utils/prompt-optimizer";

describe("Prompt Optimizer Utility", () => {
  test("analyzes whitespace, smart quotes, and repeated punctuation issues", () => {
    const text = "“Hello  world!!”   \n\n\n\nHow are you???   ";
    const analysis = analyzePromptEfficiency(text);

    expect(analysis.score).toBeLessThan(100);
    expect(analysis.issues.length).toBeGreaterThan(0);

    const categories = analysis.issues.map((i) => i.category);
    expect(categories).toContain("whitespace");
    expect(categories).toContain("unicode");
    expect(categories).toContain("punctuation");
  });

  test("optimizes prompt text by trimming trailing spaces and collapsing newlines", () => {
    const unoptimized = "Line 1   \nLine 2   \n\n\n\nLine 3";
    const result = optimizePromptText(unoptimized, {
      trimWhitespace: true,
      normalizeSpaces: true,
      collapseNewlines: true,
      convertSmartQuotes: true,
      removeRedundantPunctuation: false,
    });

    expect(result.optimizedText).toBe("Line 1\nLine 2\n\nLine 3");
    expect(result.optimizedCharCount).toBeLessThan(result.originalCharCount);
    expect(result.rulesApplied.length).toBeGreaterThan(0);
  });

  test("converts smart quotes to standard ASCII quotes", () => {
    const text = "“Smart quotes” and ‘single quotes’";
    const result = optimizePromptText(text, {
      convertSmartQuotes: true,
    });

    expect(result.optimizedText).toBe('"Smart quotes" and \'single quotes\'');
  });

  test("generates data format benchmarks for JSON, YAML, Markdown, and XML", () => {
    const benchmarks = generateFormatBenchmarks();

    expect(benchmarks.json).toContain('"user"');
    expect(benchmarks.yaml).toContain("user:");
    expect(benchmarks.markdown).toContain("Alex Rivera");
    expect(benchmarks.xml).toContain("<data>");
  });
});
