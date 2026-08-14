// vision-canvas.ts
// Interactive canvas renderer for Vision Tokenizer grid overlays

import type { VisionTokenResult } from "./vision-tokenizer";

const TILE_COLORS = [
  "#0070f3", // Blue
  "#7928ca", // Violet
  "#ff0080", // Pink
  "#50e3c2", // Cyan
  "#f5a623", // Amber
  "#00dfd8", // Teal
  "#eb367f", // Magenta
  "#171717"  // Dark
];

export interface DrawCanvasOptions {
  canvas: HTMLCanvasElement;
  image: HTMLImageElement;
  result: VisionTokenResult;
  showGrid: boolean;
  showNumbers: boolean;
  hoverIndex?: number | null;
}

export function drawVisionCanvas(options: DrawCanvasOptions): void {
  const { canvas, image, result, showGrid, showNumbers, hoverIndex } = options;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Set canvas dimension matching image natural aspect ratio
  const containerWidth = canvas.parentElement?.clientWidth || 800;
  const maxCanvasHeight = 520;

  let displayWidth = containerWidth;
  let displayHeight = Math.round((image.naturalHeight / image.naturalWidth) * displayWidth);

  if (displayHeight > maxCanvasHeight) {
    displayHeight = maxCanvasHeight;
    displayWidth = Math.round((image.naturalWidth / image.naturalHeight) * displayHeight);
  }

  canvas.width = displayWidth;
  canvas.height = displayHeight;

  ctx.clearRect(0, 0, displayWidth, displayHeight);

  // Draw background image
  ctx.drawImage(image, 0, 0, displayWidth, displayHeight);

  if (!showGrid || !result || result.tiles.length === 0) return;

  const scaleX = displayWidth / result.originalWidth;
  const scaleY = displayHeight / result.originalHeight;

  // Draw grid tiles
  result.tiles.forEach((tile, i) => {
    const rx = tile.x * scaleX;
    const ry = tile.y * scaleY;
    const rw = tile.width * scaleX;
    const rh = tile.height * scaleY;

    const isHovered = hoverIndex === tile.index;
    const color = TILE_COLORS[i % TILE_COLORS.length];

    // Overlay fill
    ctx.fillStyle = isHovered ? `${color}4D` : `${color}1A`;
    ctx.fillRect(rx, ry, rw, rh);

    // Border stroke
    ctx.strokeStyle = color;
    ctx.lineWidth = isHovered ? 3 : 1.5;
    ctx.setLineDash(result.detail === "vit" ? [2, 2] : []);
    ctx.strokeRect(rx, ry, rw, rh);

    // Tile index badge
    if (showNumbers && rw > 18 && rh > 18) {
      ctx.setLineDash([]);
      const badgeSize = Math.min(24, Math.max(14, Math.floor(rw * 0.25)));
      ctx.fillStyle = isHovered ? "#171717" : "rgba(23, 23, 23, 0.85)";
      ctx.beginPath();
      ctx.roundRect(rx + 4, ry + 4, badgeSize, badgeSize, 4);
      ctx.fill();

      ctx.fillStyle = "#ffffff";
      ctx.font = `bold ${Math.max(10, Math.floor(badgeSize * 0.55))}px Geist Mono, monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(tile.index.toString(), rx + 4 + badgeSize / 2, ry + 4 + badgeSize / 2);
    }
  });
}
