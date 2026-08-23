import {
  calculateOpenAIVisionTokens,
  calculateViTPatchTokens,
  type VisionTokenResult
} from '~/utils/vision-tokenizer';
import { drawVisionCanvas } from '~/utils/vision-canvas';

interface RatioPreset {
  id: string;
  title: string;
  ratio: string;
  width: number;
  height: number;
  filename: string;
}

const RATIO_PRESETS: Record<string, RatioPreset> = {
  '16-9': {
    id: '16-9',
    title: 'Landscape 16:9',
    ratio: '16:9',
    width: 1920,
    height: 1080,
    filename: 'sample-landscape-16-9.png',
  },
  '4-3': {
    id: '4-3',
    title: 'Standard 4:3',
    ratio: '4:3',
    width: 2048,
    height: 1536,
    filename: 'sample-standard-4-3.png',
  },
  '1-1': {
    id: '1-1',
    title: 'Square High-Res 1:1',
    ratio: '1:1',
    width: 1024,
    height: 1024,
    filename: 'sample-square-1-1.png',
  },
  '9-16': {
    id: '9-16',
    title: 'Portrait / Mobile 9:16',
    ratio: '9:16',
    width: 1080,
    height: 1920,
    filename: 'sample-portrait-9-16.png',
  },
  '3-4': {
    id: '3-4',
    title: 'Vertical Document 3:4',
    ratio: '3:4',
    width: 1200,
    height: 1600,
    filename: 'sample-vertical-3-4.png',
  },
  '21-9': {
    id: '21-9',
    title: 'Ultrawide 21:9',
    ratio: '21:9',
    width: 2560,
    height: 1080,
    filename: 'sample-ultrawide-21-9.png',
  },
  '512-512': {
    id: '512-512',
    title: 'Single Tile 1:1',
    ratio: '1:1',
    width: 512,
    height: 512,
    filename: 'sample-tile-512-512.png',
  },
};

// Aliases for compatibility
RATIO_PRESETS['diagram'] = RATIO_PRESETS['16-9'];
RATIO_PRESETS['photo'] = RATIO_PRESETS['4-3'];
RATIO_PRESETS['square'] = RATIO_PRESETS['512-512'];

class ImageTokenMatrixApp {
  private currentModel: string = 'gpt-4o';
  private currentDetail: 'high' | 'low' | 'vit' = 'high';
  private showGrid: boolean = true;
  private showGridNumbers: boolean = true;
  private loadedImage: HTMLImageElement | null = null;
  private imageFileName: string = 'sample-landscape-16-9.png';
  private hoverTileIndex: number | null = null;
  private currentResult: VisionTokenResult | null = null;
  private currentPresetKey: string = '16-9';

  private dropZone: HTMLElement | null = null;
  private fileInput: HTMLInputElement | null = null;
  private browseBtn: HTMLElement | null = null;
  private canvasContainer: HTMLElement | null = null;
  private canvas: HTMLCanvasElement | null = null;
  private filenameLabel: HTMLElement | null = null;
  private dimBadge: HTMLElement | null = null;
  private clearBtn: HTMLElement | null = null;
  private sampleBtn: HTMLElement | null = null;
  private sampleMenu: HTMLElement | null = null;

  private modelSelect: HTMLSelectElement | null = null;
  private gridCheckbox: HTMLInputElement | null = null;
  private numbersCheckbox: HTMLInputElement | null = null;

  private statTotalTokens: HTMLElement | null = null;
  private statCost: HTMLElement | null = null;
  private statBaseTokens: HTMLElement | null = null;
  private statTileTokens: HTMLElement | null = null;
  private infoOriginalSize: HTMLElement | null = null;
  private infoScaledSize: HTMLElement | null = null;
  private infoGridConfig: HTMLElement | null = null;
  private infoTotalTiles: HTMLElement | null = null;
  private tileList: HTMLElement | null = null;

  private abortController: AbortController = new AbortController();

  constructor() {
    this.initDOM();
    this.attachEventListeners();
    this.loadSamplePreset('16-9');
  }

  public reinit() {
    this.abortController.abort();
    this.abortController = new AbortController();
    this.initDOM();
    this.attachEventListeners();
    this.loadSamplePreset(this.currentPresetKey || '16-9');
  }

  private initDOM() {
    this.dropZone = document.getElementById('image-drop-zone');
    this.fileInput = document.getElementById('image-file-input') as HTMLInputElement | null;
    this.browseBtn = document.getElementById('browse-files-btn');
    this.canvasContainer = document.getElementById('image-canvas-container');
    this.canvas = document.getElementById('vision-visualizer-canvas') as HTMLCanvasElement | null;
    this.filenameLabel = document.getElementById('image-filename-label');
    this.dimBadge = document.getElementById('image-dim-badge');
    this.clearBtn = document.getElementById('clear-image-btn');
    this.sampleBtn = document.getElementById('sample-image-btn');
    this.sampleMenu = document.getElementById('sample-image-menu');

    this.modelSelect = document.getElementById('vision-model-select') as HTMLSelectElement | null;
    this.gridCheckbox = document.getElementById('show-image-grid-checkbox') as HTMLInputElement | null;
    this.numbersCheckbox = document.getElementById('show-grid-numbers-checkbox') as HTMLInputElement | null;

    if (this.gridCheckbox) this.showGrid = this.gridCheckbox.checked;
    if (this.numbersCheckbox) this.showGridNumbers = this.numbersCheckbox.checked;
    if (this.modelSelect) this.currentModel = this.modelSelect.value;

    this.statTotalTokens = document.getElementById('image-stat-total-tokens');
    this.statCost = document.getElementById('image-stat-cost');
    this.statBaseTokens = document.getElementById('image-stat-base-tokens');
    this.statTileTokens = document.getElementById('image-stat-tile-tokens');
    this.infoOriginalSize = document.getElementById('image-info-original-size');
    this.infoScaledSize = document.getElementById('image-info-scaled-size');
    this.infoGridConfig = document.getElementById('image-info-grid-config');
    this.infoTotalTiles = document.getElementById('image-info-total-tiles');
    this.tileList = document.getElementById('image-tile-list');
  }

  private attachEventListeners() {
    const signal = this.abortController.signal;

    this.browseBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.fileInput?.click();
    }, { signal });

    this.dropZone?.addEventListener('click', () => {
      this.fileInput?.click();
    }, { signal });

    this.fileInput?.addEventListener('change', (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) this.handleFile(file);
    }, { signal });

    this.modelSelect?.addEventListener('change', (e) => {
      this.currentModel = (e.target as HTMLSelectElement).value;
      if (this.currentModel === 'vit-base-patch16' || this.currentModel === 'clip-vit-b34') {
        this.currentDetail = 'vit';
        this.updateDetailButtonsUI('vit');
      } else if (this.currentDetail === 'vit') {
        this.currentDetail = 'high';
        this.updateDetailButtonsUI('high');
      }
      this.processImage();
    }, { signal });

    document.querySelectorAll('.vision-detail-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const detail = (e.currentTarget as HTMLElement).dataset.detail as 'high' | 'low' | 'vit';
        if (detail) {
          this.currentDetail = detail;
          this.updateDetailButtonsUI(detail);

          if (detail === 'vit' && !this.currentModel.includes('vit')) {
            this.currentModel = 'vit-base-patch16';
            if (this.modelSelect) this.modelSelect.value = 'vit-base-patch16';
          } else if (detail !== 'vit' && this.currentModel.includes('vit')) {
            this.currentModel = 'gpt-4o';
            if (this.modelSelect) this.modelSelect.value = 'gpt-4o';
          }
          this.processImage();
        }
      }, { signal });
    });

    this.gridCheckbox?.addEventListener('change', (e) => {
      this.showGrid = (e.target as HTMLInputElement).checked;
      this.redrawCanvas();
    }, { signal });

    this.numbersCheckbox?.addEventListener('change', (e) => {
      this.showGridNumbers = (e.target as HTMLInputElement).checked;
      this.redrawCanvas();
    }, { signal });

    ['dragenter', 'dragover'].forEach((eventName) => {
      this.dropZone?.addEventListener(eventName, (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.dropZone?.classList.add('border-[#171717]', 'bg-[#fafafa]');
      }, { signal });
    });

    ['dragleave', 'drop'].forEach((eventName) => {
      this.dropZone?.addEventListener(eventName, (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.dropZone?.classList.remove('border-[#171717]', 'bg-[#fafafa]');
      }, { signal });
    });

    this.dropZone?.addEventListener('drop', (e: DragEvent) => {
      const file = e.dataTransfer?.files?.[0];
      if (file) this.handleFile(file);
    }, { signal });

    window.addEventListener('paste', (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (items) {
        for (let i = 0; i < items.length; i++) {
          if (items[i].type.indexOf('image') !== -1) {
            const blob = items[i].getAsFile();
            if (blob) this.handleFile(blob, 'pasted-image.png');
            break;
          }
        }
      }
    }, { signal });

    this.clearBtn?.addEventListener('click', () => {
      this.loadedImage = null;
      if (this.fileInput) this.fileInput.value = '';
      if (this.canvasContainer) this.canvasContainer.classList.add('hidden');
      if (this.dropZone) this.dropZone.classList.remove('hidden');
      this.resetStats();
    }, { signal });

    // Sample image dropdown menu toggle
    this.sampleBtn?.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (!this.sampleMenu) return;
      const isHidden = this.sampleMenu.classList.contains('hidden');
      if (isHidden) {
        this.sampleMenu.classList.remove('hidden');
        this.sampleBtn?.setAttribute('aria-expanded', 'true');
      } else {
        this.sampleMenu.classList.add('hidden');
        this.sampleBtn?.setAttribute('aria-expanded', 'false');
      }
    }, { signal });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
      if (
        this.sampleMenu &&
        !this.sampleMenu.classList.contains('hidden') &&
        !this.sampleMenu.contains(e.target as Node) &&
        e.target !== this.sampleBtn &&
        !this.sampleBtn?.contains(e.target as Node)
      ) {
        this.sampleMenu.classList.add('hidden');
        this.sampleBtn?.setAttribute('aria-expanded', 'false');
      }
    }, { signal });

    // Sample image preset items
    document.querySelectorAll('.sample-img-item').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const presetKey = (e.currentTarget as HTMLElement).dataset.preset;
        if (this.sampleMenu) {
          this.sampleMenu.classList.add('hidden');
          this.sampleBtn?.setAttribute('aria-expanded', 'false');
        }
        if (presetKey) {
          this.loadSamplePreset(presetKey);
        }
      }, { signal });
    });

    window.addEventListener('resize', () => {
      this.redrawCanvas();
    }, { signal });
  }

  private updateDetailButtonsUI(activeDetail: 'high' | 'low' | 'vit') {
    const activeClass = "vision-detail-btn rounded-lg bg-white px-3 py-1 text-xs font-semibold text-[#171717] shadow-sm transition-all";
    const inactiveClass = "vision-detail-btn rounded-lg px-3 py-1 text-xs font-medium text-[#666666] hover:text-[#171717] transition-all";

    const highBtn = document.getElementById('detail-high-btn');
    const lowBtn = document.getElementById('detail-low-btn');
    const vitBtn = document.getElementById('detail-vit-btn');

    if (highBtn) highBtn.className = activeDetail === 'high' ? activeClass : inactiveClass;
    if (lowBtn) lowBtn.className = activeDetail === 'low' ? activeClass : inactiveClass;
    if (vitBtn) vitBtn.className = activeDetail === 'vit' ? activeClass : inactiveClass;
  }

  private handleFile(file: File, overrideName?: string) {
    if (!file.type.startsWith('image/')) return;
    this.imageFileName = overrideName || file.name;

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        this.loadedImage = img;
        if (this.dropZone) this.dropZone.classList.add('hidden');
        if (this.canvasContainer) this.canvasContainer.classList.remove('hidden');
        if (this.filenameLabel) this.filenameLabel.textContent = this.imageFileName;
        if (this.dimBadge) this.dimBadge.textContent = img.naturalWidth + 'x' + img.naturalHeight;
        this.processImage();
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  }

  private loadSamplePreset(presetKey: string) {
    this.currentPresetKey = presetKey;
    const preset = RATIO_PRESETS[presetKey] || RATIO_PRESETS['16-9'];
    const w = preset.width;
    const h = preset.height;
    const title = preset.title;

    // Generate high-quality procedural image referencing the current sample image styling
    const dummyCanvas = document.createElement('canvas');
    dummyCanvas.width = w;
    dummyCanvas.height = h;
    const ctx = dummyCanvas.getContext('2d');

    if (ctx) {
      // 1. Subtle smooth gradient background
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(1, '#fafafa');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // 2. Subtle Precision Grid Lines
      const step = Math.max(60, Math.floor(Math.min(w, h) / 9));
      ctx.strokeStyle = 'rgba(23, 23, 23, 0.08)';
      ctx.lineWidth = 1.5;

      for (let x = 0; x < w; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // 3. Technical Corner Crosshair Brackets
      const bracketLen = Math.floor(Math.min(w, h) * 0.06);
      const margin = Math.floor(Math.min(w, h) * 0.04);
      ctx.strokeStyle = '#171717';
      ctx.lineWidth = 3;

      // Top-Left
      ctx.beginPath();
      ctx.moveTo(margin, margin + bracketLen);
      ctx.lineTo(margin, margin);
      ctx.lineTo(margin + bracketLen, margin);
      ctx.stroke();

      // Top-Right
      ctx.beginPath();
      ctx.moveTo(w - margin - bracketLen, margin);
      ctx.lineTo(w - margin, margin);
      ctx.lineTo(w - margin, margin + bracketLen);
      ctx.stroke();

      // Bottom-Left
      ctx.beginPath();
      ctx.moveTo(margin, h - margin - bracketLen);
      ctx.lineTo(margin, h - margin);
      ctx.lineTo(margin + bracketLen, h - margin);
      ctx.stroke();

      // Bottom-Right
      ctx.beginPath();
      ctx.moveTo(w - margin - bracketLen, h - margin);
      ctx.lineTo(w - margin, h - margin);
      ctx.lineTo(w - margin, h - margin - bracketLen);
      ctx.stroke();

      // 4. Center Aspect Ratio Framing Box
      const boxMargin = margin + bracketLen + 20;
      const boxW = w - boxMargin * 2;
      const boxH = h - boxMargin * 2;

      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.beginPath();
      ctx.roundRect(boxMargin, boxMargin, boxW, boxH, 16);
      ctx.fill();

      ctx.strokeStyle = 'rgba(23, 23, 23, 0.15)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // 5. Header Typography (Exactly matching current sample image layout)
      const fontSizeTitle = Math.max(16, Math.floor(Math.min(w, h) * 0.038));
      const fontSizeSubtitle = Math.max(12, Math.floor(Math.min(w, h) * 0.024));
      const fontSizeDetail = Math.max(10, Math.floor(Math.min(w, h) * 0.018));

      ctx.fillStyle = '#171717';
      ctx.font = `bold ${fontSizeTitle}px Geist, sans-serif`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(`LLM Matrix Lab Vision Sample: ${preset.title.toUpperCase()}`, boxMargin + 30, boxMargin + 30);

      ctx.fillStyle = '#666666';
      ctx.font = `${fontSizeSubtitle}px 'Geist Mono', monospace`;
      ctx.fillText(`Resolution: ${w} × ${h} px  |  Aspect Ratio: ${preset.ratio}`, boxMargin + 30, boxMargin + 30 + fontSizeTitle * 1.4);

      ctx.fillStyle = '#888888';
      ctx.font = `${fontSizeDetail}px 'Geist Mono', monospace`;
      ctx.fillText(`Tile Grid Breakdown: OpenAI 512×512 Tiles  •  ViT 16×16 Spatial Patches`, boxMargin + 30, boxMargin + 30 + fontSizeTitle * 1.4 + fontSizeSubtitle * 1.5);

      // 6. Central Visual Node Glyph
      const centerX = w / 2;
      const centerY = h / 2 + Math.floor(fontSizeTitle * 0.8);
      const glyphRadius = Math.min(boxW, boxH) * 0.16;

      if (glyphRadius > 24) {
        ctx.fillStyle = '#171717';
        ctx.beginPath();
        ctx.roundRect(centerX - glyphRadius, centerY - glyphRadius, glyphRadius * 2, glyphRadius * 2, 12);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.font = `bold ${Math.floor(glyphRadius * 0.45)}px 'Geist Mono', monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(preset.ratio, centerX, centerY - glyphRadius * 0.15);

        ctx.fillStyle = '#a0a0a0';
        ctx.font = `bold ${Math.floor(glyphRadius * 0.22)}px 'Geist Mono', monospace`;
        ctx.fillText(`${w}×${h}`, centerX, centerY + glyphRadius * 0.4);
      }

      // 7. Bottom Spec Badge
      ctx.fillStyle = '#171717';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.font = `bold ${fontSizeDetail}px 'Geist Mono', monospace`;
      ctx.fillText(`LLM MATRIX LAB MULTIMODAL BENCHMARK • ${preset.ratio} • ${w}×${h} PX`, centerX, boxMargin + boxH - 20);
    }

    const img = new Image();
    img.onload = () => {
      this.loadedImage = img;
      this.imageFileName = preset.filename;
      if (this.dropZone) this.dropZone.classList.add('hidden');
      if (this.canvasContainer) this.canvasContainer.classList.remove('hidden');
      if (this.filenameLabel) this.filenameLabel.textContent = title;
      if (this.dimBadge) this.dimBadge.textContent = `${w}x${h}`;
      this.processImage();
    };
    img.src = dummyCanvas.toDataURL('image/png');
  }

  private processImage() {
    if (!this.loadedImage || !this.canvas) return;

    const w = this.loadedImage.naturalWidth;
    const h = this.loadedImage.naturalHeight;

    if (this.currentModel === 'vit-base-patch16') {
      this.currentResult = calculateViTPatchTokens(w, h, 16, 'ViT-Base/16 (16x16 Patches)');
    } else if (this.currentModel === 'clip-vit-b34') {
      this.currentResult = calculateViTPatchTokens(w, h, 14, 'CLIP ViT-B/34 (14x14 Patches)');
    } else if (this.currentDetail === 'low') {
      this.currentResult = calculateOpenAIVisionTokens(w, h, 'low', this.currentModel === 'gpt-4-turbo' ? 'GPT-4 Turbo Vision (Low Detail)' : 'GPT-4o Vision (Low Detail)');
    } else {
      this.currentResult = calculateOpenAIVisionTokens(w, h, 'high', this.currentModel === 'gpt-4-turbo' ? 'GPT-4 Turbo Vision (Tile Grid)' : 'GPT-4o Vision (Tile Grid)');
    }

    this.renderStats();
    this.redrawCanvas();
  }

  private redrawCanvas() {
    if (this.loadedImage && this.currentResult && this.canvas) {
      drawVisionCanvas({
        canvas: this.canvas,
        image: this.loadedImage,
        result: this.currentResult,
        showGrid: this.showGrid,
        showNumbers: this.showGridNumbers,
        hoverIndex: this.hoverTileIndex
      });
    }
  }

  private renderStats() {
    if (!this.currentResult) return;
    const res = this.currentResult;

    if (this.statTotalTokens) this.statTotalTokens.textContent = res.totalTokens.toLocaleString();
    if (this.statCost) this.statCost.textContent = '~$ ' + res.estimatedCostUsd.toFixed(6) + ' USD';
    if (this.statBaseTokens) this.statBaseTokens.textContent = res.baseTokens.toString();
    if (this.statTileTokens) this.statTileTokens.textContent = res.tileTokens.toString();

    if (this.infoOriginalSize) this.infoOriginalSize.textContent = res.originalWidth + ' x ' + res.originalHeight + ' px';
    if (this.infoScaledSize) this.infoScaledSize.textContent = res.scaledWidth + ' x ' + res.scaledHeight + ' px';
    if (this.infoGridConfig) this.infoGridConfig.textContent = res.cols + ' cols × ' + res.rows + ' rows';
    if (this.infoTotalTiles) this.infoTotalTiles.textContent = res.totalTiles + ' tiles';

    if (this.tileList) {
      if (res.tiles.length === 0) {
        this.tileList.innerHTML = '<span class="text-[#888888] italic text-[11px]">No grid tiles</span>';
        return;
      }

      this.tileList.innerHTML = res.tiles
        .map(
          (t) =>
            `<div class="tile-list-item flex items-center justify-between rounded-lg border border-[#ebebeb] bg-[#fafafa] px-2.5 py-1.5 transition-colors hover:border-[#171717] cursor-pointer" data-tile-index="${t.index}">
              <div class="flex items-center gap-2">
                <span class="font-bold text-[#171717]">Tile #${t.index}</span>
                <span class="text-[#888888] text-[10px]">(${t.x}, ${t.y})</span>
              </div>
              <span class="text-[#666666] font-semibold">${res.detail === 'vit' ? '1 token' : '170 tokens'}</span>
            </div>`
        )
        .join('');

      this.tileList.querySelectorAll('.tile-list-item').forEach((el) => {
        el.addEventListener('mouseenter', (e) => {
          const idx = parseInt((e.currentTarget as HTMLElement).dataset.tileIndex || '0', 10);
          this.hoverTileIndex = idx;
          this.redrawCanvas();
        });

        el.addEventListener('mouseleave', () => {
          this.hoverTileIndex = null;
          this.redrawCanvas();
        });
      });
    }
  }

  private resetStats() {
    if (this.statTotalTokens) this.statTotalTokens.textContent = '0';
    if (this.statCost) this.statCost.textContent = '~$ 0.000000 USD';
    if (this.statBaseTokens) this.statBaseTokens.textContent = '85';
    if (this.statTileTokens) this.statTileTokens.textContent = '0';
    if (this.infoOriginalSize) this.infoOriginalSize.textContent = '-';
    if (this.infoScaledSize) this.infoScaledSize.textContent = '-';
    if (this.infoGridConfig) this.infoGridConfig.textContent = '-';
    if (this.infoTotalTiles) this.infoTotalTiles.textContent = '-';
    if (this.tileList) this.tileList.innerHTML = '<span class="text-[#888888] italic text-[11px]">Upload an image to inspect grid tiles…</span>';
  }
}

let imageAppInstance: ImageTokenMatrixApp | null = null;

function initImageTokenMatrix() {
  if (document.getElementById('vision-visualizer-canvas')) {
    if (!imageAppInstance) {
      imageAppInstance = new ImageTokenMatrixApp();
    } else {
      imageAppInstance.reinit();
    }
  }
}

if (typeof window !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initImageTokenMatrix);
  } else {
    initImageTokenMatrix();
  }
  document.addEventListener('astro:page-load', initImageTokenMatrix);
}
