import Graphemer from "graphemer";

const textDecoder = new TextDecoder();
const graphemer = new Graphemer();

export type Segment = {
  text: string;
  tokens: { id: number; idx: number }[];
};

export interface HFTokenizerLike {
  encode(text: string): number[];
  model: {
    convert_ids_to_tokens(tokens: number[]): string[];
  };
  decoder(tokens: string[]): string;
}

function getSingleTokenBytes(encoder: any, token: number): Uint8Array {
  if (typeof encoder.decodeSingleTokenBytes === "function") {
    return encoder.decodeSingleTokenBytes(token);
  }
  if (typeof encoder.decode_single_token_bytes === "function") {
    return encoder.decode_single_token_bytes(token);
  }
  if (encoder.textMap && typeof encoder.textMap.get === "function") {
    const b = encoder.textMap.get(token);
    if (b) return b;
  }
  if (encoder.inverseSpecialTokens && encoder.inverseSpecialTokens[token]) {
    const spec = encoder.inverseSpecialTokens[token];
    return spec instanceof Uint8Array ? spec : new TextEncoder().encode(String(spec));
  }
  try {
    const str = encoder.decode([token]);
    return new TextEncoder().encode(str);
  } catch {
    return new Uint8Array();
  }
}

export function getTiktokenSegments(
  encoder: any,
  inputText: string
): Segment[] {
  const tokens = typeof encoder.encode === "function" ? Array.from(encoder.encode(inputText, "all")) as number[] : [];
  const segments: Segment[] = [];

  let byteAcc: number[] = [];
  let tokenAcc: { id: number; idx: number }[] = [];
  let inputGraphemes = graphemer.splitGraphemes(inputText);

  for (let idx = 0; idx < tokens.length; idx++) {
    const token = tokens[idx]!;
    const rawBytes = getSingleTokenBytes(encoder, token);

    byteAcc.push(...Array.from(rawBytes));
    tokenAcc.push({ id: token, idx });

    const segmentText = textDecoder.decode(new Uint8Array(byteAcc));
    const graphemes = graphemer.splitGraphemes(segmentText);

    if (graphemes.every((item, i) => inputGraphemes[i] === item)) {
      segments.push({ text: segmentText, tokens: tokenAcc });

      byteAcc = [];
      tokenAcc = [];
      inputGraphemes = inputGraphemes.slice(graphemes.length);
    }
  }

  if (byteAcc.length > 0) {
    const segmentText = textDecoder.decode(new Uint8Array(byteAcc));
    segments.push({ text: segmentText, tokens: tokenAcc });
  }

  return segments;
}

export function getHuggingfaceSegments(
  tokenizer: HFTokenizerLike,
  inputText: string,
  removeFirstToken = false
): Segment[] {
  const tokens = Array.from(tokenizer.encode(inputText));
  if (removeFirstToken && tokens.length > 0) {
    tokens.shift();
  }

  const segments: Segment[] = [];
  let inputGraphemes = graphemer.splitGraphemes(inputText);

  if (!tokenizer.model || typeof tokenizer.model.convert_ids_to_tokens !== "function") {
    return tokens.map((id, idx) => ({
      text: tokenizer.decoder ? tokenizer.decoder([id] as any) : String(id),
      tokens: [{ id, idx }],
    }));
  }

  const tokenStrs = tokenizer.model.convert_ids_to_tokens(tokens);
  let startTokenIdx = 0;
  let tokenAcc: { id: number; idx: number }[] = [];

  for (let idx = 0; idx < tokens.length; idx++) {
    tokenAcc.push({ id: tokens[idx]!, idx });

    const prev = tokenizer.decoder(tokenStrs.slice(0, startTokenIdx + 1));
    const curr = tokenizer.decoder(tokenStrs.slice(0, idx + 1));

    const segmentText = prev === curr ? curr : curr.slice(prev.length);
    const graphemes = graphemer.splitGraphemes(segmentText);

    if (graphemes.every((item, i) => inputGraphemes[i] === item)) {
      segments.push({ text: segmentText, tokens: tokenAcc });

      tokenAcc = [];
      startTokenIdx = idx;
      inputGraphemes = inputGraphemes.slice(graphemes.length);
    }
  }

  if (tokenAcc.length > 0) {
    const curr = tokenizer.decoder(tokenStrs.slice(0, tokens.length));
    const prev = tokenizer.decoder(tokenStrs.slice(0, startTokenIdx + 1));
    const segmentText = prev === curr ? curr : curr.slice(prev.length);
    segments.push({ text: segmentText, tokens: tokenAcc });
  }

  return segments;
}
