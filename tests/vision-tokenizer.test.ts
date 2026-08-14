import { describe, test, expect } from "vitest";
import { calculateOpenAIVisionTokens, calculateViTPatchTokens } from "../src/utils/vision-tokenizer";

describe("Vision Tokenizer Calculations (spec 0002 & 0004)", () => {
  test("calculates OpenAI GPT-4o tile breakdown for standard 1024x1024 image", () => {
    const result = calculateOpenAIVisionTokens(1024, 1024, "high", "gpt-4o");
    
    expect(result.totalTokens).toBeGreaterThan(0);
    expect(result.cols).toBeGreaterThan(0);
    expect(result.rows).toBeGreaterThan(0);
    expect(result.tiles.length).toBeGreaterThan(0);
  });

  test("calculates ViT spatial patch grid for standard image", () => {
    const result = calculateViTPatchTokens(512, 512, 16, "vit-base-patch16");

    expect(result.cols).toBe(32);
    expect(result.rows).toBe(32);
    expect(result.totalTiles).toBe(1024);
    expect(result.totalTokens).toBe(1025); // 1024 patches + 1 CLS token
  });
});
