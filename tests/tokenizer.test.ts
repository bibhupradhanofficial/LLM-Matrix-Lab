import { describe, test, expect } from "vitest";
import { createTokenizer } from "../src/models/tokenizer";

describe("Tokenizer Model Factory & Segments", () => {
  test("tokenizes text with gpt-4o model using o200k_base encoding", async () => {
    const tokenizer = await createTokenizer("gpt-4o");
    const result = tokenizer.tokenize("Hello, LLM Matrix Lab!");

    expect(result.name).toBe("gpt-4o");
    expect(result.count).toBeGreaterThan(0);
    expect(result.tokens).toBeInstanceOf(Array);
    expect(result.segments?.length).toBeGreaterThan(0);
    expect(result.segments?.map(s => s.text).join("")).toBe("Hello, LLM Matrix Lab!");
  }, 20000);

  test("tokenizes text with cl100k_base encoding", async () => {
    const tokenizer = await createTokenizer("cl100k_base");
    const result = tokenizer.tokenize("Testing BPE segmentation.");

    expect(result.name).toBe("cl100k_base");
    expect(result.count).toBeGreaterThan(0);
    expect(result.segments?.map(s => s.text).join("")).toBe("Testing BPE segmentation.");
  }, 20000);
});
