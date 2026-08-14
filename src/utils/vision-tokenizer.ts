// vision-tokenizer.ts
// Calculation algorithms for OpenAI Vision and Vision Transformer (ViT) image tokenization

export interface TileRect {
  x: number;
  y: number;
  width: number;
  height: number;
  index: number;
}

export interface VisionTokenResult {
  model: string;
  detail: "low" | "high" | "vit";
  originalWidth: number;
  originalHeight: number;
  scaledWidth: number;
  scaledHeight: number;
  cols: number;
  rows: number;
  totalTiles: number;
  baseTokens: number;
  tileTokens: number;
  totalTokens: number;
  estimatedCostUsd: number;
  tiles: TileRect[];
}

/**
 * Calculates OpenAI Vision tokens based on the official OpenAI Vision pricing logic:
 * - Low detail mode: Fixed 85 tokens.
 * - High detail mode:
 *   1. Scale image to fit inside 2048x2048 while preserving aspect ratio.
 *   2. Scale image such that shortest side is 512px long.
 *   3. Count 512x512 tiles needed to cover scaled image.
 *   4. Each tile costs 170 tokens.
 *   5. Add 85 base tokens.
 */
export function calculateOpenAIVisionTokens(
  width: number,
  height: number,
  detail: "low" | "high" = "high",
  modelName: string = "gpt-4o"
): VisionTokenResult {
  if (width <= 0 || height <= 0) {
    return {
      model: modelName,
      detail,
      originalWidth: 0,
      originalHeight: 0,
      scaledWidth: 0,
      scaledHeight: 0,
      cols: 0,
      rows: 0,
      totalTiles: 0,
      baseTokens: 0,
      tileTokens: 0,
      totalTokens: 0,
      estimatedCostUsd: 0,
      tiles: []
    };
  }

  if (detail === "low") {
    return {
      model: modelName,
      detail: "low",
      originalWidth: width,
      originalHeight: height,
      scaledWidth: width,
      scaledHeight: height,
      cols: 1,
      rows: 1,
      totalTiles: 1,
      baseTokens: 85,
      tileTokens: 0,
      totalTokens: 85,
      estimatedCostUsd: (85 / 1000) * 0.0025,
      tiles: [{ x: 0, y: 0, width, height, index: 1 }]
    };
  }

  // Step 1: Scale to fit inside 2048x2048
  let scaledW = width;
  let scaledH = height;

  if (scaledW > 2048 || scaledH > 2048) {
    const aspect = width / height;
    if (scaledW > scaledH) {
      scaledW = 2048;
      scaledH = Math.round(2048 / aspect);
    } else {
      scaledH = 2048;
      scaledW = Math.round(2048 * aspect);
    }
  }

  // Step 2: Scale such that shortest side is 512px
  const minSide = Math.min(scaledW, scaledH);
  if (minSide > 0) {
    const scaleFactor = 512 / minSide;
    scaledW = Math.round(scaledW * scaleFactor);
    scaledH = Math.round(scaledH * scaleFactor);
  }

  // Step 3: Compute number of 512x512 tiles
  const cols = Math.ceil(scaledW / 512);
  const rows = Math.ceil(scaledH / 512);
  const totalTiles = cols * rows;

  const baseTokens = 85;
  const tileTokens = totalTiles * 170;
  const totalTokens = baseTokens + tileTokens;

  // Cost estimate (~$0.0025 per 1k input tokens for gpt-4o)
  const estimatedCostUsd = (totalTokens / 1000) * 0.0025;

  // Generate tile rectangles over original image dimensions
  const tiles: TileRect[] = [];
  const origTileW = width / cols;
  const origTileH = height / rows;

  let count = 1;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      tiles.push({
        x: Math.round(c * origTileW),
        y: Math.round(r * origTileH),
        width: Math.round(origTileW),
        height: Math.round(origTileH),
        index: count++
      });
    }
  }

  return {
    model: modelName,
    detail: "high",
    originalWidth: width,
    originalHeight: height,
    scaledWidth: scaledW,
    scaledHeight: scaledH,
    cols,
    rows,
    totalTiles,
    baseTokens,
    tileTokens,
    totalTokens,
    estimatedCostUsd,
    tiles
  };
}

/**
 * Calculates Vision Transformer (ViT / CLIP) patch tokens:
 * Chops image into PxP patches (e.g. 16x16 or 14x14).
 * Each patch becomes 1 token, plus 1 [CLS] token.
 */
export function calculateViTPatchTokens(
  width: number,
  height: number,
  patchSize: number = 16,
  modelName: string = "ViT-Base/16"
): VisionTokenResult {
  if (width <= 0 || height <= 0) {
    return {
      model: modelName,
      detail: "vit",
      originalWidth: 0,
      originalHeight: 0,
      scaledWidth: 0,
      scaledHeight: 0,
      cols: 0,
      rows: 0,
      totalTiles: 0,
      baseTokens: 1,
      tileTokens: 0,
      totalTokens: 1,
      estimatedCostUsd: 0,
      tiles: []
    };
  }

  const cols = Math.floor(width / patchSize);
  const rows = Math.floor(height / patchSize);
  const totalTiles = cols * rows;

  const baseTokens = 1; // [CLS] token
  const tileTokens = totalTiles;
  const totalTokens = baseTokens + tileTokens;

  const estimatedCostUsd = (totalTokens / 1000) * 0.001;

  const tiles: TileRect[] = [];
  let count = 1;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      tiles.push({
        x: c * patchSize,
        y: r * patchSize,
        width: patchSize,
        height: patchSize,
        index: count++
      });
    }
  }

  return {
    model: modelName,
    detail: "vit",
    originalWidth: width,
    originalHeight: height,
    scaledWidth: width,
    scaledHeight: height,
    cols,
    rows,
    totalTiles,
    baseTokens,
    tileTokens,
    totalTokens,
    estimatedCostUsd,
    tiles
  };
}
