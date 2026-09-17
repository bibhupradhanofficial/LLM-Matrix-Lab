/**
 * 2D Convolution Engine, Activation Functions, and Colormaps
 */

export type ActivationFunction = 'linear' | 'relu' | 'leaky_relu' | 'tanh' | 'sigmoid';
export type PaddingMode = 'valid' | 'same';
export type ColormapMode = 'deeplizard' | 'viridis' | 'magma' | 'grayscale';

export interface ConvolveStepResult {
  outRow: number;
  outCol: number;
  inTopLeft: { row: number; col: number };
  inBottomRight: { row: number; col: number };
  window: number[][]; // extracted slice from padded image
  kernel: number[][]; // filter matrix
  products: number[][]; // element-wise window[i][j] * kernel[i][j]
  sum: number; // raw Frobenius sum
  bias: number;
  preActivation: number;
  activatedValue: number;
  arithmeticString: string;
}

export interface MaxPoolingConfig {
  filterHeight: number;
  filterWidth: number;
  verticalStride: number;
  horizontalStride: number;
}

export interface MaxPoolingOutput {
  featureMap: number[][];
  maxCoordsMap: { r: number; c: number }[][];
  outHeight: number;
  outWidth: number;
  inHeight: number;
  inWidth: number;
  minVal: number;
  maxVal: number;
  config: MaxPoolingConfig;
}

export interface MaxPoolingStepResult {
  outRow: number;
  outCol: number;
  inTopLeft: { row: number; col: number };
  inBottomRight: { row: number; col: number };
  window: number[][];
  maxVal: number;
  maxIndexInWindow: { r: number; c: number };
  maxGlobalCoord: { row: number; col: number };
  arithmeticString: string;
}

export interface ConvolutionOutput {
  featureMap: number[][];
  preActivationMap: number[][];
  outHeight: number;
  outWidth: number;
  inHeight: number;
  inWidth: number;
  padTop: number;
  padLeft: number;
  paddedImage: number[][];
  minVal: number;
  maxVal: number;
  kernel: number[][];
  stride: number;
  padding: PaddingMode;
  activation: ActivationFunction;
  bias: number;
}

// -------------------------------------------------------------
// ACTIVATIONS
// -------------------------------------------------------------
export function applyActivation(x: number, fn: ActivationFunction): number {
  switch (fn) {
    case 'relu':
      return Math.max(0, x);
    case 'leaky_relu':
      return x >= 0 ? x : 0.01 * x;
    case 'tanh':
      return Math.tanh(x);
    case 'sigmoid':
      return 1 / (1 + Math.exp(-Math.max(-40, Math.min(40, x))));
    case 'linear':
    default:
      return x;
  }
}

// -------------------------------------------------------------
// PADDING & 2D CONVOLUTION
// -------------------------------------------------------------
export function padImage(image: number[][], padTop: number, padBottom: number, padLeft: number, padRight: number): number[][] {
  const inH = image.length;
  const inW = image[0].length;
  const outH = inH + padTop + padBottom;
  const outW = inW + padLeft + padRight;

  const padded: number[][] = Array.from({ length: outH }, () => Array(outW).fill(0));

  for (let r = 0; r < inH; r++) {
    for (let c = 0; c < inW; c++) {
      padded[r + padTop][c + padLeft] = image[r][c];
    }
  }

  return padded;
}

export function computeFullConvolution(
  image: number[][],
  kernel: number[][],
  stride = 1,
  padding: PaddingMode = 'valid',
  activation: ActivationFunction = 'linear',
  bias = 0
): ConvolutionOutput {
  const inH = image.length;
  const inW = image[0].length;
  const kH = kernel.length;
  const kW = kernel[0].length;

  let padTop = 0;
  let padBottom = 0;
  let padLeft = 0;
  let padRight = 0;

  if (padding === 'same') {
    const totalPadH = Math.max(0, (inH - 1) * stride + kH - inH);
    const totalPadW = Math.max(0, (inW - 1) * stride + kW - inW);
    padTop = Math.floor(totalPadH / 2);
    padBottom = totalPadH - padTop;
    padLeft = Math.floor(totalPadW / 2);
    padRight = totalPadW - padLeft;
  }

  const paddedImage = padImage(image, padTop, padBottom, padLeft, padRight);
  const padH = paddedImage.length;
  const padW = paddedImage[0].length;

  const outHeight = Math.floor((padH - kH) / stride) + 1;
  const outWidth = Math.floor((padW - kW) / stride) + 1;

  const featureMap: number[][] = Array.from({ length: outHeight }, () => Array(outWidth).fill(0));
  const preActivationMap: number[][] = Array.from({ length: outHeight }, () => Array(outWidth).fill(0));

  let minVal = Infinity;
  let maxVal = -Infinity;

  for (let or = 0; or < outHeight; or++) {
    for (let oc = 0; oc < outWidth; oc++) {
      const rStart = or * stride;
      const cStart = oc * stride;

      let sum = 0;
      for (let kr = 0; kr < kH; kr++) {
        for (let kc = 0; kc < kW; kc++) {
          sum += paddedImage[rStart + kr][cStart + kc] * kernel[kr][kc];
        }
      }

      const preAct = sum + bias;
      const activated = applyActivation(preAct, activation);

      preActivationMap[or][oc] = preAct;
      featureMap[or][oc] = activated;

      if (activated < minVal) minVal = activated;
      if (activated > maxVal) maxVal = activated;
    }
  }

  if (minVal === Infinity) minVal = 0;
  if (maxVal === -Infinity) maxVal = 0;

  return {
    featureMap,
    preActivationMap,
    outHeight,
    outWidth,
    inHeight: inH,
    inWidth: inW,
    padTop,
    padLeft,
    paddedImage,
    minVal,
    maxVal,
    kernel,
    stride,
    padding,
    activation,
    bias,
  };
}

// -------------------------------------------------------------
// STEP CALCULATION (Live Frobenius Breakdown)
// -------------------------------------------------------------
export function computeStepDetails(
  conv: ConvolutionOutput,
  outRow: number,
  outCol: number
): ConvolveStepResult {
  const { paddedImage, kernel, stride, bias, activation, padTop, padLeft } = conv;
  const kH = kernel.length;
  const kW = kernel[0].length;

  const rStart = outRow * stride;
  const cStart = outCol * stride;

  const window: number[][] = [];
  const products: number[][] = [];
  const formulaParts: string[] = [];
  let sum = 0;

  for (let kr = 0; kr < kH; kr++) {
    const rowWindow: number[] = [];
    const rowProd: number[] = [];
    for (let kc = 0; kc < kW; kc++) {
      const pixelVal = paddedImage[rStart + kr]?.[cStart + kc] ?? 0;
      const weight = kernel[kr][kc];
      const prod = pixelVal * weight;

      rowWindow.push(pixelVal);
      rowProd.push(prod);
      sum += prod;

      const formattedPixel = Number.isInteger(pixelVal) ? pixelVal.toString() : pixelVal.toFixed(1);
      const formattedWeight = Number.isInteger(weight) ? weight.toString() : weight.toFixed(2);
      formulaParts.push(`(${formattedPixel} × ${formattedWeight})`);
    }
    window.push(rowWindow);
    products.push(rowProd);
  }

  const preActivation = sum + bias;
  const activatedValue = applyActivation(preActivation, activation);

  const equationBody = formulaParts.join(' + ');
  const biasStr = bias !== 0 ? ` + ${bias >= 0 ? bias : `(${bias})`}` : '';
  const arithmeticString = `${equationBody}${biasStr} = ${preActivation.toFixed(1)}${
    activation !== 'linear' ? ` → ${activation}(${preActivation.toFixed(1)}) = ${activatedValue.toFixed(1)}` : ''
  }`;

  return {
    outRow,
    outCol,
    inTopLeft: { row: rStart - padTop, col: cStart - padLeft },
    inBottomRight: { row: rStart + kH - 1 - padTop, col: cStart + kW - 1 - padLeft },
    window,
    kernel,
    products,
    sum,
    bias,
    preActivation,
    activatedValue,
    arithmeticString,
  };
}

// -------------------------------------------------------------
// COLORMAP ENGINE
// -------------------------------------------------------------
export function getPixelColor(
  val: number,
  minVal: number,
  maxVal: number,
  mode: ColormapMode = 'deeplizard'
): string {
  if (mode === 'grayscale') {
    // 0..255 scale
    const norm = Math.max(0, Math.min(255, Math.round(val)));
    return `rgb(${norm}, ${norm}, ${norm})`;
  }

  if (mode === 'deeplizard') {
    // Deeplizard specific: Red for positive activations, Blue for negative activations!
    if (val === 0) {
      return 'rgb(255, 255, 255)'; // Neutral white/black or dark canvas
    }
    const maxAbs = Math.max(Math.abs(minVal), Math.abs(maxVal), 1);
    const intensity = Math.min(1, Math.abs(val) / maxAbs);

    if (val > 0) {
      // Vibrant positive red (e.g. #ff3344)
      const r = 255;
      const g = Math.round(255 * (1 - intensity * 0.85));
      const b = Math.round(255 * (1 - intensity * 0.85));
      return `rgb(${r}, ${g}, ${b})`;
    } else {
      // Vibrant negative blue (e.g. #0070f3)
      const r = Math.round(255 * (1 - intensity * 0.85));
      const g = Math.round(255 * (1 - intensity * 0.65));
      const b = 255;
      return `rgb(${r}, ${g}, ${b})`;
    }
  }

  if (mode === 'viridis') {
    const norm = maxVal === minVal ? 0.5 : Math.max(0, Math.min(1, (val - minVal) / (maxVal - minVal)));
    // Viridis approx curve
    const r = Math.round(255 * (0.282 - 0.238 * norm + 0.941 * norm * norm));
    const g = Math.round(255 * (0.14 + 1.2 * norm - 0.4 * norm * norm));
    const b = Math.round(255 * (0.47 + 0.3 * norm - 0.7 * norm * norm));
    return `rgb(${Math.max(0, Math.min(255, r))}, ${Math.max(0, Math.min(255, g))}, ${Math.max(0, Math.min(255, b))})`;
  }

  if (mode === 'magma') {
    const norm = maxVal === minVal ? 0.5 : Math.max(0, Math.min(1, (val - minVal) / (maxVal - minVal)));
    const r = Math.round(255 * (norm < 0.5 ? norm * 2 : 1));
    const g = Math.round(255 * (norm > 0.4 ? (norm - 0.4) * 1.6 : 0));
    const b = Math.round(255 * (norm < 0.7 ? norm * 1.4 : 1));
    return `rgb(${Math.max(0, Math.min(255, r))}, ${Math.max(0, Math.min(255, g))}, ${Math.max(0, Math.min(255, b))})`;
  }

  return 'rgb(128, 128, 128)';
}

// -------------------------------------------------------------
// MAX POOLING ENGINE
// -------------------------------------------------------------
export function computeMaxPooling(
  image: number[][],
  config: MaxPoolingConfig
): MaxPoolingOutput {
  const inH = image.length;
  const inW = image[0]?.length ?? 0;
  const { filterHeight, filterWidth, verticalStride, horizontalStride } = config;

  const safeFilterH = Math.max(1, Math.min(inH, filterHeight));
  const safeFilterW = Math.max(1, Math.min(inW, filterWidth));
  const safeVStride = Math.max(1, verticalStride);
  const safeHStride = Math.max(1, horizontalStride);

  const outHeight = Math.max(1, Math.floor((inH - safeFilterH) / safeVStride) + 1);
  const outWidth = Math.max(1, Math.floor((inW - safeFilterW) / safeHStride) + 1);

  const featureMap: number[][] = Array.from({ length: outHeight }, () => Array(outWidth).fill(0));
  const maxCoordsMap: { r: number; c: number }[][] = Array.from({ length: outHeight }, () =>
    Array.from({ length: outWidth }, () => ({ r: 0, c: 0 }))
  );

  let minVal = Infinity;
  let maxVal = -Infinity;

  for (let or = 0; or < outHeight; or++) {
    for (let oc = 0; oc < outWidth; oc++) {
      const rStart = or * safeVStride;
      const cStart = oc * safeHStride;

      let currentMax = -Infinity;
      let maxLocalR = 0;
      let maxLocalC = 0;

      for (let kr = 0; kr < safeFilterH; kr++) {
        for (let kc = 0; kc < safeFilterW; kc++) {
          const val = image[rStart + kr]?.[cStart + kc] ?? 0;
          if (val > currentMax) {
            currentMax = val;
            maxLocalR = kr;
            maxLocalC = kc;
          }
        }
      }

      if (currentMax === -Infinity) currentMax = 0;

      featureMap[or][oc] = currentMax;
      maxCoordsMap[or][oc] = { r: maxLocalR, c: maxLocalC };

      if (currentMax < minVal) minVal = currentMax;
      if (currentMax > maxVal) maxVal = currentMax;
    }
  }

  if (minVal === Infinity) minVal = 0;
  if (maxVal === -Infinity) maxVal = 0;

  return {
    featureMap,
    maxCoordsMap,
    outHeight,
    outWidth,
    inHeight: inH,
    inWidth: inW,
    minVal,
    maxVal,
    config: {
      filterHeight: safeFilterH,
      filterWidth: safeFilterW,
      verticalStride: safeVStride,
      horizontalStride: safeHStride,
    },
  };
}

export function computeMaxPoolingStepDetails(
  pooling: MaxPoolingOutput,
  image: number[][],
  outRow: number,
  outCol: number
): MaxPoolingStepResult {
  const { config, outHeight, outWidth, maxCoordsMap } = pooling;
  const { filterHeight, filterWidth, verticalStride, horizontalStride } = config;

  const safeOutRow = Math.max(0, Math.min(outHeight - 1, outRow));
  const safeOutCol = Math.max(0, Math.min(outWidth - 1, outCol));

  const rStart = safeOutRow * verticalStride;
  const cStart = safeOutCol * horizontalStride;

  const window: number[][] = [];
  const pixelList: number[] = [];

  for (let kr = 0; kr < filterHeight; kr++) {
    const rowList: number[] = [];
    for (let kc = 0; kc < filterWidth; kc++) {
      const val = image[rStart + kr]?.[cStart + kc] ?? 0;
      rowList.push(val);
      pixelList.push(val);
    }
    window.push(rowList);
  }

  const maxIndexInWindow = maxCoordsMap[safeOutRow]?.[safeOutCol] ?? { r: 0, c: 0 };
  const maxVal = window[maxIndexInWindow.r]?.[maxIndexInWindow.c] ?? Math.max(...pixelList, 0);
  const maxGlobalCoord = {
    row: rStart + maxIndexInWindow.r,
    col: cStart + maxIndexInWindow.c,
  };

  const formattedPixels = pixelList.map((p) => (Number.isInteger(p) ? p.toString() : p.toFixed(1)));
  const arithmeticString = `max(${formattedPixels.join(', ')}) = ${Number.isInteger(maxVal) ? maxVal : maxVal.toFixed(1)}`;

  return {
    outRow: safeOutRow,
    outCol: safeOutCol,
    inTopLeft: { row: rStart, col: cStart },
    inBottomRight: { row: rStart + filterHeight - 1, col: cStart + filterWidth - 1 },
    window,
    maxVal,
    maxIndexInWindow,
    maxGlobalCoord,
    arithmeticString,
  };
}
