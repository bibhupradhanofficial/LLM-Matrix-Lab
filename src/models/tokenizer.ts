import { hackModelsRemoveFirstToken } from "./index";
import { get_encoding, encoding_for_model, type Tiktoken } from "tiktoken";
import { oaiEncodings, oaiModels, openSourceModels } from "./index";
import type { z } from "zod";
import {
  getHuggingfaceSegments,
  getTiktokenSegments,
  type Segment,
} from "~/utils/segments";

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

      const enc =
        model === "gpt-3.5-turbo" || model === "gpt-4" || model === "gpt-4-32k"
          ? get_encoding("cl100k_base", {
              "<|im_start|>": 100264,
              "<|im_end|>": 100265,
              "<|im_sep|>": 100266,
            })
          : model === "gpt-4o"
          ? get_encoding("o200k_base", {
              "<|im_start|>": 200264,
              "<|im_end|>": 200265,
              "<|im_sep|>": 200266,
            })
          : // @ts-expect-error legacy model support
            encoding_for_model(model);
      this.name = enc.name ?? model;
      this.enc = enc;
    } else if (isEncoding.success) {
      this.enc = get_encoding(isEncoding.data);
      this.name = isEncoding.data;
    } else {
      throw new Error(`Invalid model or encoding: ${model}`);
    }
  }

  tokenize(text: string): TokenizerResult {
    const tokens = [...(this.enc?.encode(text, "all") ?? [])];
    return {
      name: this.name,
      tokens,
      segments: getTiktokenSegments(this.enc, text),
      count: tokens.length,
    };
  }

  free(): void {
    this.enc.free();
  }
}

export class OpenSourceTokenizer implements Tokenizer {
  name: string;

  constructor(private tokenizer: any, name?: string) {
    this.name = name ?? tokenizer.name;
  }

  static async load(
    model: z.infer<typeof openSourceModels>
  ): Promise<any> {
    // Dynamic import from CDN with vite-ignore so Vite dev server does not bundle onnxruntime on initial load
    // @ts-ignore
    const { PreTrainedTokenizer, env } = await import(/* @vite-ignore */ "https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2");

    if (typeof window !== "undefined") {
      env.remoteHost = window.location.origin;
      env.remotePathTemplate = "/hf/{model}";
      env.allowLocalModels = false;
      env.useBrowserCache = true;
    }

    const t = await PreTrainedTokenizer.from_pretrained(model, {
      progress_callback: (progress: any) => {
        console.debug(`Loading tokenizer "${model}"`, progress);
      },
    });
    return t;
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
    const pretrained = await OpenSourceTokenizer.load(ossModel.data);
    const tokenizer = new OpenSourceTokenizer(pretrained, name);
    tokenizerCache.set(name, tokenizer);
    return tokenizer;
  }

  throw new Error(`Unsupported model or encoding: ${name}`);
}
