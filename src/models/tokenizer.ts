import { hackModelsRemoveFirstToken } from "./index";
import { getEncoding, encodingForModel, type Tiktoken } from "js-tiktoken";
import { oaiEncodings, oaiModels, openSourceModels } from "./index";
import type { z } from "zod";
import {
  getHuggingfaceSegments,
  getTiktokenSegments,
  type Segment,
} from "../utils/segments";

export interface TokenizerResult {
  name: string;
  tokens: number[];
  segments?: Segment[];
  count: number;
}

export interface Tokenizer {
  name: string;
  tokenize(text: string): TokenizerResult;
  free?(): void;
}

export class TiktokenTokenizer implements Tokenizer {
  private enc: Tiktoken;
  name: string;

  constructor(model: z.infer<typeof oaiModels> | z.infer<typeof oaiEncodings>) {
    const isModel = oaiModels.safeParse(model);
    const isEncoding = oaiEncodings.safeParse(model);

    if (isModel.success) {
      if (
        model === "text-embedding-3-small" ||
        model === "text-embedding-3-large"
      ) {
        throw new Error("Model embedding tokenizer is currently unavailable in browser");
      }

      try {
        if (model === "gpt-4o") {
          this.enc = getEncoding("o200k_base");
        } else if (model === "gpt-3.5-turbo" || model === "gpt-4" || model === "gpt-4-32k") {
          this.enc = getEncoding("cl100k_base");
        } else {
          this.enc = encodingForModel(model as any);
        }
      } catch {
        this.enc = getEncoding("cl100k_base");
      }
      this.name = model;
    } else if (isEncoding.success) {
      try {
        this.enc = getEncoding(isEncoding.data as any);
      } catch {
        this.enc = getEncoding("cl100k_base");
      }
      this.name = isEncoding.data;
    } else {
      throw new Error("Invalid model or encoding: " + model);
    }
  }

  tokenize(text: string): TokenizerResult {
    const tokens = Array.from(this.enc.encode(text, "all"));
    return {
      name: this.name,
      tokens,
      segments: getTiktokenSegments(this.enc, text),
      count: tokens.length,
    };
  }

  free(): void {}
}

export class OpenSourceTokenizer implements Tokenizer {
  name: string;

  constructor(private tokenizer: any, name?: string) {
    this.name = name || tokenizer.name;
  }

  static async load(model: z.infer<typeof openSourceModels>): Promise<any> {
    try {
      const { PreTrainedTokenizer, env } = await import("@xenova/transformers");
      if (typeof window !== "undefined") {
        env.remoteHost = window.location.origin;
        env.remotePathTemplate = "/hf/{model}";
        env.allowLocalModels = false;
        env.useBrowserCache = true;
      }
      return await PreTrainedTokenizer.from_pretrained(model, {
        progress_callback: (progress: any) => {
          console.debug("Loading tokenizer", model, progress);
        },
      });
    } catch (e) {
      console.warn("Failed to load local transformers tokenizer for " + model + ", falling back to CDN", e);
      // @ts-ignore
      const { PreTrainedTokenizer } = await import(/* @vite-ignore */ "https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2");
      return await PreTrainedTokenizer.from_pretrained(model);
    }
  }

  tokenize(text: string): TokenizerResult {
    const tokens = this.tokenizer.encode(text);
    const removeFirstToken = (
      hackModelsRemoveFirstToken.options as string[]
    ).includes(this.name);
    return {
      name: this.name,
      tokens,
      segments: getHuggingfaceSegments(this.tokenizer, text, removeFirstToken),
      count: tokens.length,
    };
  }
}

const tokenizerCache = new Map<string, Tokenizer>();

export async function createTokenizer(name: string): Promise<Tokenizer> {
  if (tokenizerCache.has(name)) {
    return tokenizerCache.get(name)!;
  }

  const oaiEncoding = oaiEncodings.safeParse(name);
  if (oaiEncoding.success) {
    const tokenizer = new TiktokenTokenizer(oaiEncoding.data);
    tokenizerCache.set(name, tokenizer);
    return tokenizer;
  }

  const oaiModel = oaiModels.safeParse(name);
  if (oaiModel.success) {
    const tokenizer = new TiktokenTokenizer(oaiModel.data);
    tokenizerCache.set(name, tokenizer);
    return tokenizer;
  }

  const ossModel = openSourceModels.safeParse(name);
  if (ossModel.success) {
    try {
      const pretrained = await OpenSourceTokenizer.load(ossModel.data);
      const tokenizer = new OpenSourceTokenizer(pretrained, name);
      tokenizerCache.set(name, tokenizer);
      return tokenizer;
    } catch (err: any) {
      console.warn("OpenSource tokenizer load fallback for " + name + ": using Tiktoken cl100k_base", err);
      const fallback = new TiktokenTokenizer("cl100k_base");
      tokenizerCache.set(name, fallback);
      return fallback;
    }
  }

  throw new Error("Unsupported model or encoding: " + name);
}
