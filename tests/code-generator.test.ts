import { describe, test, expect } from "vitest";
import {
  generateTiktokenPythonSnippet,
  generateTransformersPythonSnippet,
  generateJavaScriptSnippet,
  generateLangChainSnippet,
  generateLlamaIndexSnippet
} from "../src/utils/code-generator";

describe("Code Generator Engine (AC-3, AC-4)", () => {
  const options = {
    model: "gpt-4o",
    text: "Welcome to LLM Matrix Lab: Multi-Model Tokenizer, Neural Network, & 3D LLM Visualization!",
    mode: "raw" as const
  };

  test("covers AC-3 & AC-4: generates Python tiktoken code snippet with model and prompt", () => {
    const code = generateTiktokenPythonSnippet(options);
    expect(code).toContain("import tiktoken");
    expect(code).toContain("o200k_base");
    expect(code).toContain("Welcome to LLM Matrix Lab");
    expect(code).toContain("encoding.encode(prompt)");
  });

  test("covers AC-3 & AC-4: generates Python transformers code snippet with HuggingFace mapping", () => {
    const hfOptions = {
      model: "Llama-3",
      text: "Testing transformers integration.",
      mode: "raw" as const
    };
    const code = generateTransformersPythonSnippet(hfOptions);
    expect(code).toContain("from transformers import AutoTokenizer");
    expect(code).toContain("meta-llama/Meta-Llama-3-8B-Instruct");
    expect(code).toContain("AutoTokenizer.from_pretrained");
    expect(code).toContain("tokenizer.encode(prompt");
  });

  test("covers AC-3 & AC-4: generates JS/TS code snippet for Tiktoken models", () => {
    const code = generateJavaScriptSnippet(options);
    expect(code).toContain('import { getEncoding } from "js-tiktoken"');
    expect(code).toContain('getEncoding("o200k_base")');
    expect(code).toContain("encoding.encode(prompt)");
  });

  test("covers AC-3 & AC-4: generates JS/TS code snippet for Hugging Face Transformers models", () => {
    const hfOptions = {
      model: "google/gemma-7b",
      text: "Gemma test.",
      mode: "raw" as const
    };
    const code = generateJavaScriptSnippet(hfOptions);
    expect(code).toContain('import { AutoTokenizer } from "@huggingface/transformers"');
    expect(code).toContain("google/gemma-7b");
    expect(code).toContain("AutoTokenizer.from_pretrained");
  });

  test("covers AC-3 & AC-4: generates LangChain python/TS code snippet", () => {
    const code = generateLangChainSnippet(options);
    expect(code).toContain("from langchain_text_splitters import TokenTextSplitter");
    expect(code).toContain("o200k_base");
    expect(code).toContain("TokenTextSplitter(");
    expect(code).toContain("text_splitter.split_text(doc_text)");
  });

  test("covers AC-3 & AC-4: generates LlamaIndex python code snippet", () => {
    const code = generateLlamaIndexSnippet(options);
    expect(code).toContain("from llama_index.core.node_parser import TokenTextSplitter");
    expect(code).toContain("from llama_index.core import Document");
    expect(code).toContain("tiktoken.encoding_for_model");
    expect(code).toContain("splitter.get_nodes_from_documents");
  });

  test("covers AC-4: safely handles multiline prompts and double quotes in python string formatter", () => {
    const multilineOptions = {
      model: "gpt-4o",
      text: 'Line 1\nLine 2 with "quotes"',
      mode: "raw" as const
    };
    const code = generateTiktokenPythonSnippet(multilineOptions);
    expect(code).toContain('"""Line 1\nLine 2 with "quotes""""');
  });
});
