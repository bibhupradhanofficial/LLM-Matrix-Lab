/**
 * CNN Datasets, Sample 28x28 Bitmaps, Geometric Patterns, and Filter Kernels
 */

export interface FilterDef {
  id: string;
  name: string;
  category: 'Edge' | 'Prewitt' | 'Sobel' | 'Sharpen & Blur' | 'Morphological' | 'Custom';
  matrix: number[][];
  description: string;
  bias?: number;
}

export interface SampleImage {
  id: string;
  label: string;
  category: string;
  grid: number[][]; // 28x28 array of 0..255 or 0..1
}

export interface DatasetDef {
  id: string;
  name: string;
  category: string;
  samples: SampleImage[];
}

// -------------------------------------------------------------
// HELPER: Generate clean 28x28 procedural & rasterized patterns
// -------------------------------------------------------------
function createBlank28x28(): number[][] {
  return Array.from({ length: 28 }, () => Array(28).fill(0));
}

function normalizeGrid(grid: number[][]): number[][] {
  return grid.map((row) => row.map((val) => Math.max(0, Math.min(255, Math.round(val)))));
}

// Procedural generator for standard MNIST-like digits
function generateDigitGrid(digit: number): number[][] {
  const g = createBlank28x28();

  const setPixel = (r: number, c: number, v = 255) => {
    if (r >= 0 && r < 28 && c >= 0 && c < 28) {
      g[r][c] = Math.max(g[r][c], v);
    }
  };

  const drawThickLine = (r1: number, c1: number, r2: number, c2: number, w = 1.8, val = 250) => {
    const steps = Math.max(Math.abs(r2 - r1), Math.abs(c2 - c1)) * 4 || 1;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const r = r1 + (r2 - r1) * t;
      const c = c1 + (c2 - c1) * t;
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const dist = Math.sqrt(dr * dr + dc * dc);
          if (dist <= w) {
            const intensity = Math.round(val * (1 - dist / (w + 0.6)));
            setPixel(Math.round(r + dr), Math.round(c + dc), intensity);
          }
        }
      }
    }
  };

  const drawEllipseArc = (
    cr: number,
    cc: number,
    rx: number,
    ry: number,
    startAngle: number,
    endAngle: number,
    w = 1.8,
    val = 250
  ) => {
    const steps = 60;
    for (let i = 0; i <= steps; i++) {
      const theta = startAngle + ((endAngle - startAngle) * i) / steps;
      const r = cr + Math.sin(theta) * ry;
      const c = cc + Math.cos(theta) * rx;
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const dist = Math.sqrt(dr * dr + dc * dc);
          if (dist <= w) {
            const intensity = Math.round(val * (1 - dist / (w + 0.6)));
            setPixel(Math.round(r + dr), Math.round(c + dc), intensity);
          }
        }
      }
    }
  };

  switch (digit) {
    case 0:
      drawEllipseArc(14, 14, 7, 10, 0, Math.PI * 2, 2.0);
      break;
    case 1:
      drawThickLine(7, 11, 6, 14, 1.5);
      drawThickLine(6, 14, 22, 14, 2.2);
      drawThickLine(22, 9, 22, 19, 1.6);
      break;
    case 2:
      drawEllipseArc(9, 14, 6.5, 4.5, -Math.PI * 0.9, Math.PI * 0.2, 2.0);
      drawThickLine(11, 19, 22, 7, 2.1);
      drawThickLine(22, 7, 22, 21, 2.2);
      break;
    case 3:
      drawEllipseArc(10, 14, 6.5, 4.5, -Math.PI * 0.8, Math.PI * 0.6, 2.0);
      drawEllipseArc(17, 14, 7, 5, -Math.PI * 0.5, Math.PI * 0.9, 2.0);
      break;
    case 4:
      drawThickLine(6, 17, 18, 7, 2.0);
      drawThickLine(18, 7, 18, 22, 2.2);
      drawThickLine(11, 18, 23, 18, 2.2);
      break;
    case 5:
      drawThickLine(6, 20, 6, 8, 2.2);
      drawThickLine(6, 8, 13, 8, 2.0);
      drawEllipseArc(17, 13, 7, 5.5, -Math.PI * 0.6, Math.PI * 0.85, 2.1);
      break;
    case 6:
      drawEllipseArc(11, 15, 7, 6, Math.PI * 0.4, Math.PI * 1.1, 2.2);
      drawEllipseArc(17, 14, 6.5, 5.5, 0, Math.PI * 2, 2.1);
      break;
    case 7:
      drawThickLine(6, 7, 6, 21, 2.2);
      drawThickLine(6, 21, 22, 11, 2.1);
      drawThickLine(13, 11, 13, 17, 1.6);
      break;
    case 8:
      drawEllipseArc(10, 14, 5.5, 4.5, 0, Math.PI * 2, 2.0);
      drawEllipseArc(18, 14, 6.5, 5.5, 0, Math.PI * 2, 2.1);
      break;
    case 9:
      drawEllipseArc(11, 14, 6.5, 5.5, 0, Math.PI * 2, 2.1);
      drawThickLine(11, 20, 22, 13, 2.2);
      break;
    default:
      drawEllipseArc(14, 14, 7, 9, 0, Math.PI * 2);
  }

  return normalizeGrid(g);
}

// Procedural generator for Fashion MNIST samples
function generateFashionGrid(category: string): number[][] {
  const g = createBlank28x28();

  const setPixel = (r: number, c: number, v = 255) => {
    if (r >= 0 && r < 28 && c >= 0 && c < 28) {
      g[r][c] = Math.max(g[r][c], v);
    }
  };

  const drawLine = (r1: number, c1: number, r2: number, c2: number, w = 1.8, val = 240) => {
    const steps = Math.max(Math.abs(r2 - r1), Math.abs(c2 - c1)) * 4 || 1;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const r = r1 + (r2 - r1) * t;
      const c = c1 + (c2 - c1) * t;
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const dist = Math.sqrt(dr * dr + dc * dc);
          if (dist <= w) {
            const intensity = Math.round(val * (1 - dist / (w + 0.5)));
            setPixel(Math.round(r + dr), Math.round(c + dc), intensity);
          }
        }
      }
    }
  };

  const fillRect = (r1: number, c1: number, r2: number, c2: number, val = 220) => {
    for (let r = r1; r <= r2; r++) {
      for (let c = c1; c <= c2; c++) {
        setPixel(r, c, val);
      }
    }
  };

  switch (category) {
    case 't-shirt':
      fillRect(7, 10, 23, 17, 210);
      drawLine(7, 10, 12, 4, 2.2, 220);
      fillRect(8, 4, 14, 10, 190);
      drawLine(7, 17, 12, 23, 2.2, 220);
      fillRect(8, 17, 14, 23, 190);
      for (let c = 11; c <= 16; c++) {
        g[6][c] = 0;
        g[7][c] = 40;
      }
      break;
    case 'trouser':
      fillRect(5, 8, 9, 19, 230);
      fillRect(10, 8, 23, 13, 210);
      fillRect(10, 14, 23, 19, 210);
      for (let r = 11; r <= 23; r++) {
        g[r][13] = 0;
        g[r][14] = 0;
      }
      break;
    case 'dress':
      fillRect(5, 11, 10, 16, 220);
      for (let r = 11; r <= 23; r++) {
        const spread = Math.round(((r - 11) / 12) * 6);
        for (let c = 11 - spread; c <= 16 + spread; c++) {
          setPixel(r, c, 210);
        }
      }
      break;
    case 'sneaker':
      fillRect(14, 5, 20, 22, 220);
      fillRect(20, 4, 23, 23, 255);
      drawLine(15, 5, 20, 4, 2.0, 240);
      drawLine(14, 15, 10, 19, 2.2, 220);
      fillRect(10, 16, 15, 22, 200);
      break;
    case 'bag':
      fillRect(11, 7, 22, 20, 220);
      for (let theta = 0; theta <= Math.PI; theta += 0.1) {
        const r = Math.round(11 - Math.sin(theta) * 5);
        const c = Math.round(13.5 + Math.cos(theta) * 4);
        setPixel(r, c, 240);
        setPixel(r + 1, c, 200);
      }
      break;
    case 'ankle-boot':
      fillRect(7, 14, 19, 21, 220);
      fillRect(17, 5, 22, 22, 230);
      fillRect(22, 5, 24, 23, 255);
      fillRect(21, 18, 24, 22, 255);
      break;
    case 'pullover':
      fillRect(6, 9, 22, 18, 220);
      drawLine(6, 9, 19, 4, 2.5, 210);
      drawLine(6, 18, 19, 23, 2.5, 210);
      break;
    case 'coat':
      fillRect(5, 8, 24, 19, 210);
      drawLine(5, 8, 18, 3, 2.4, 200);
      drawLine(5, 19, 18, 24, 2.4, 200);
      for (let r = 7; r <= 24; r++) {
        g[r][13] = 60;
        g[r][14] = 80;
      }
      break;
    case 'sandal':
      fillRect(21, 4, 23, 23, 240);
      drawLine(21, 6, 16, 10, 2.0, 230);
      drawLine(21, 14, 15, 17, 2.0, 230);
      drawLine(21, 20, 14, 19, 2.0, 230);
      break;
    case 'shirt':
      fillRect(6, 9, 22, 18, 220);
      drawLine(6, 9, 18, 5, 2.2, 200);
      drawLine(6, 18, 18, 22, 2.2, 200);
      drawLine(5, 11, 9, 13.5, 1.8, 255);
      drawLine(5, 16, 9, 13.5, 1.8, 255);
      break;
    default:
      fillRect(8, 8, 20, 20, 220);
  }

  return normalizeGrid(g);
}

// Procedural generator for Geometric patterns
function generateShapeGrid(shape: string): number[][] {
  const g = createBlank28x28();

  switch (shape) {
    case 'circle': {
      for (let r = 0; r < 28; r++) {
        for (let c = 0; c < 28; c++) {
          const d = Math.sqrt((r - 13.5) ** 2 + (c - 13.5) ** 2);
          if (d <= 9 && d >= 6.5) {
            g[r][c] = 255;
          } else if (d < 6.5) {
            g[r][c] = 60;
          }
        }
      }
      break;
    }
    case 'cross': {
      for (let r = 0; r < 28; r++) {
        for (let c = 0; c < 28; c++) {
          if ((c >= 12 && c <= 15 && r >= 4 && r <= 23) || (r >= 12 && r <= 15 && c >= 4 && c <= 23)) {
            g[r][c] = 255;
          }
        }
      }
      break;
    }
    case 'diagonal': {
      for (let r = 0; r < 28; r++) {
        for (let c = 0; c < 28; c++) {
          if (Math.abs(r - c) <= 3) {
            g[r][c] = 255;
          }
        }
      }
      break;
    }
    case 'checkerboard': {
      for (let r = 0; r < 28; r++) {
        for (let c = 0; c < 28; c++) {
          const br = Math.floor(r / 4);
          const bc = Math.floor(c / 4);
          g[r][c] = (br + bc) % 2 === 0 ? 255 : 30;
        }
      }
      break;
    }
    case 'horizontal_bars': {
      for (let r = 0; r < 28; r++) {
        for (let c = 0; c < 28; c++) {
          g[r][c] = Math.floor(r / 3) % 2 === 0 ? 255 : 0;
        }
      }
      break;
    }
    case 'vertical_bars': {
      for (let r = 0; r < 28; r++) {
        for (let c = 0; c < 28; c++) {
          g[r][c] = Math.floor(c / 3) % 2 === 0 ? 255 : 0;
        }
      }
      break;
    }
    case 'step_edge': {
      for (let r = 0; r < 28; r++) {
        for (let c = 0; c < 28; c++) {
          g[r][c] = c >= 14 ? 255 : 0;
        }
      }
      break;
    }
    default:
      for (let r = 7; r <= 20; r++) {
        for (let c = 7; c <= 20; c++) {
          g[r][c] = 255;
        }
      }
  }

  return normalizeGrid(g);
}

// -------------------------------------------------------------
// DATASETS EXPORT
// -------------------------------------------------------------
export const CNN_DATASETS: Record<string, DatasetDef> = {
  mnist: {
    id: 'mnist',
    name: 'MNIST Handwritten Digits',
    category: 'Benchmark',
    samples: [
      { id: 'mnist_0', label: 'Digit 0', category: 'MNIST', grid: generateDigitGrid(0) },
      { id: 'mnist_1', label: 'Digit 1', category: 'MNIST', grid: generateDigitGrid(1) },
      { id: 'mnist_2', label: 'Digit 2', category: 'MNIST', grid: generateDigitGrid(2) },
      { id: 'mnist_3', label: 'Digit 3', category: 'MNIST', grid: generateDigitGrid(3) },
      { id: 'mnist_4', label: 'Digit 4', category: 'MNIST', grid: generateDigitGrid(4) },
      { id: 'mnist_5', label: 'Digit 5', category: 'MNIST', grid: generateDigitGrid(5) },
      { id: 'mnist_6', label: 'Digit 6', category: 'MNIST', grid: generateDigitGrid(6) },
      { id: 'mnist_7', label: 'Digit 7', category: 'MNIST', grid: generateDigitGrid(7) },
      { id: 'mnist_8', label: 'Digit 8', category: 'MNIST', grid: generateDigitGrid(8) },
      { id: 'mnist_9', label: 'Digit 9', category: 'MNIST', grid: generateDigitGrid(9) },
    ],
  },
  fashion_mnist: {
    id: 'fashion_mnist',
    name: 'Fashion MNIST',
    category: 'Benchmark',
    samples: [
      { id: 'fashion_tshirt', label: 'T-shirt / Top', category: 'Fashion', grid: generateFashionGrid('t-shirt') },
      { id: 'fashion_trouser', label: 'Trouser', category: 'Fashion', grid: generateFashionGrid('trouser') },
      { id: 'fashion_pullover', label: 'Pullover', category: 'Fashion', grid: generateFashionGrid('pullover') },
      { id: 'fashion_dress', label: 'Dress', category: 'Fashion', grid: generateFashionGrid('dress') },
      { id: 'fashion_coat', label: 'Coat', category: 'Fashion', grid: generateFashionGrid('coat') },
      { id: 'fashion_sandal', label: 'Sandal', category: 'Fashion', grid: generateFashionGrid('sandal') },
      { id: 'fashion_shirt', label: 'Shirt', category: 'Fashion', grid: generateFashionGrid('shirt') },
      { id: 'fashion_sneaker', label: 'Sneaker', category: 'Fashion', grid: generateFashionGrid('sneaker') },
      { id: 'fashion_bag', label: 'Bag', category: 'Fashion', grid: generateFashionGrid('bag') },
      { id: 'fashion_boot', label: 'Ankle Boot', category: 'Fashion', grid: generateFashionGrid('ankle-boot') },
    ],
  },
  geometric_shapes: {
    id: 'geometric_shapes',
    name: 'Geometric Patterns',
    category: 'Synthetic',
    samples: [
      { id: 'shape_circle', label: 'Ring / Circle', category: 'Shapes', grid: generateShapeGrid('circle') },
      { id: 'shape_cross', label: 'Cross / Plus', category: 'Shapes', grid: generateShapeGrid('cross') },
      { id: 'shape_diagonal', label: 'Diagonal Line', category: 'Shapes', grid: generateShapeGrid('diagonal') },
      { id: 'shape_checkerboard', label: 'Checkerboard', category: 'Shapes', grid: generateShapeGrid('checkerboard') },
      { id: 'shape_hbars', label: 'Horizontal Stripes', category: 'Shapes', grid: generateShapeGrid('horizontal_bars') },
      { id: 'shape_vbars', label: 'Vertical Stripes', category: 'Shapes', grid: generateShapeGrid('vertical_bars') },
      { id: 'shape_step', label: 'Step Edge (Half-split)', category: 'Shapes', grid: generateShapeGrid('step_edge') },
    ],
  },
};

// -------------------------------------------------------------
// FILTER KERNELS
// -------------------------------------------------------------
export const CNN_FILTERS: FilterDef[] = [
  // 1. Basic Directional Edge Filters
  {
    id: 'top_edge',
    name: 'Top Edge Filter',
    category: 'Edge',
    matrix: [
      [-1, -1, -1],
      [0, 0, 0],
      [1, 1, 1],
    ],
    description: 'Detects horizontal transitions where luminance increases downward (top boundary).',
  },
  {
    id: 'bottom_edge',
    name: 'Bottom Edge Filter',
    category: 'Edge',
    matrix: [
      [1, 1, 1],
      [0, 0, 0],
      [-1, -1, -1],
    ],
    description: 'Detects horizontal transitions where luminance increases upward (bottom boundary).',
  },
  {
    id: 'left_edge',
    name: 'Left Edge Filter',
    category: 'Edge',
    matrix: [
      [1, 0, -1],
      [1, 0, -1],
      [1, 0, -1],
    ],
    description: 'Detects vertical edges where brightness increases to the left.',
  },
  {
    id: 'right_edge',
    name: 'Right Edge Filter',
    category: 'Edge',
    matrix: [
      [-1, 0, 1],
      [-1, 0, 1],
      [-1, 0, 1],
    ],
    description: 'Detects vertical edges where brightness increases to the right.',
  },

  // 2. Prewitt Operators
  {
    id: 'prewitt_top',
    name: 'Prewitt Top Filter',
    category: 'Prewitt',
    matrix: [
      [-1, -1, -1],
      [0, 0, 0],
      [1, 1, 1],
    ],
    description: 'Prewitt horizontal derivative operator measuring vertical spatial intensity gradient.',
  },
  {
    id: 'prewitt_bottom',
    name: 'Prewitt Bottom Filter',
    category: 'Prewitt',
    matrix: [
      [1, 1, 1],
      [0, 0, 0],
      [-1, -1, -1],
    ],
    description: 'Inverted Prewitt horizontal derivative responding to bottom boundary gradients.',
  },
  {
    id: 'prewitt_left',
    name: 'Prewitt Left Filter',
    category: 'Prewitt',
    matrix: [
      [1, 0, -1],
      [1, 0, -1],
      [1, 0, -1],
    ],
    description: 'Prewitt vertical derivative operator measuring horizontal spatial intensity gradient.',
  },
  {
    id: 'prewitt_right',
    name: 'Prewitt Right Filter',
    category: 'Prewitt',
    matrix: [
      [-1, 0, 1],
      [-1, 0, 1],
      [-1, 0, 1],
    ],
    description: 'Prewitt vertical operator measuring rightward rising gradients.',
  },

  // 3. Sobel Operators (Weighted center for noise suppression)
  {
    id: 'sobel_top',
    name: 'Sobel Top Filter',
    category: 'Sobel',
    matrix: [
      [-1, -2, -1],
      [0, 0, 0],
      [1, 2, 1],
    ],
    description: 'Sobel horizontal gradient with center-weighted smoothing to suppress high-frequency noise.',
  },
  {
    id: 'sobel_bottom',
    name: 'Sobel Bottom Filter',
    category: 'Sobel',
    matrix: [
      [1, 2, 1],
      [0, 0, 0],
      [-1, -2, -1],
    ],
    description: 'Inverted Sobel horizontal gradient highlighting upward illumination transitions.',
  },
  {
    id: 'sobel_left',
    name: 'Sobel Left Filter',
    category: 'Sobel',
    matrix: [
      [1, 0, -1],
      [2, 0, -2],
      [1, 0, -1],
    ],
    description: 'Sobel vertical gradient operator highlighting vertical left-facing boundaries.',
  },
  {
    id: 'sobel_right',
    name: 'Sobel Right Filter',
    category: 'Sobel',
    matrix: [
      [-1, 0, 1],
      [-2, 0, 2],
      [-1, 0, 1],
    ],
    description: 'Sobel vertical gradient operator highlighting vertical right-facing boundaries.',
  },

  // 4. Sharpen, Blur & Ridge Detection
  {
    id: 'laplacian_ridge',
    name: 'Laplacian / Ridge Detection',
    category: 'Sharpen & Blur',
    matrix: [
      [-1, -1, -1],
      [-1, 8, -1],
      [-1, -1, -1],
    ],
    description: 'Omnidirectional second-derivative operator highlighting all ridge lines and sharp boundaries.',
  },
  {
    id: 'sharpen',
    name: 'Sharpen Kernel',
    category: 'Sharpen & Blur',
    matrix: [
      [0, -1, 0],
      [-1, 5, -1],
      [0, -1, 0],
    ],
    description: 'Amplifies high-frequency differences against neighbors while conserving total energy.',
  },
  {
    id: 'gaussian_blur',
    name: 'Gaussian Blur (3x3 Approx)',
    category: 'Sharpen & Blur',
    matrix: [
      [1 / 16, 2 / 16, 1 / 16],
      [2 / 16, 4 / 16, 2 / 16],
      [1 / 16, 2 / 16, 1 / 16],
    ],
    description: '2D isotropic Gaussian smoothing kernel for noise reduction and feature softening.',
  },
  {
    id: 'box_blur',
    name: 'Box Blur (Uniform 3x3)',
    category: 'Sharpen & Blur',
    matrix: [
      [1 / 9, 1 / 9, 1 / 9],
      [1 / 9, 1 / 9, 1 / 9],
      [1 / 9, 1 / 9, 1 / 9],
    ],
    description: 'Unweighted average filter computing mean intensity of local 3x3 neighborhood.',
  },
  {
    id: 'emboss',
    name: 'Emboss Kernel',
    category: 'Morphological',
    matrix: [
      [-2, -1, 0],
      [-1, 1, 1],
      [0, 1, 2],
    ],
    description: '3D pseudo-embossing lighting effect highlighting 45° diagonal relief contours.',
  },
  {
    id: 'identity',
    name: 'Identity Filter',
    category: 'Morphological',
    matrix: [
      [0, 0, 0],
      [0, 1, 0],
      [0, 0, 0],
    ],
    description: 'Pass-through filter returning exact unmodified central pixel value.',
  },
  {
    id: 'custom',
    name: 'Custom Filter (User Editable)',
    category: 'Custom',
    matrix: [
      [0, 0, 0],
      [0, 1, 0],
      [0, 0, 0],
    ],
    description: 'Fully interactive kernel: type in custom numeric weights to test any filter response!',
  },
];
