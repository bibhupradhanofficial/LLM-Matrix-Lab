import {
  calculateOpenAIVisionTokens,
  calculateViTPatchTokens,
  type VisionTokenResult
} from '~/utils/vision-tokenizer';
import { drawVisionCanvas } from '~/utils/vision-canvas';

class ImageTokenMatrixApp {
  private currentModel: string = 'gpt-4o';
  private currentDetail: 'high' | 'low' | 'vit' = 'high';
  private showGrid: boolean = true;
  private showGridNumbers: boolean = true;
  private loadedImage: HTMLImageElement | null = null;
  private imageFileName: string = 'sample-diagram.png';
  private hoverTileIndex: number | null = null;
  private currentResult: VisionTokenResult | null = null;

  private dropZone: HTMLElement | null = null;
  private fileInput: HTMLInputElement | null = null;
  private browseBtn: HTMLElement | null = null;
  private canvasContainer: HTMLElement | null = null;
  private canvas: HTMLCanvasElement | null = null;
  private filenameLabel: HTMLElement | null = null;
  private dimBadge: HTMLElement | null = null;
  private removeImgBtn: HTMLElement | null = null;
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

  constructor() {
    this.initDOM();
    this.attachEventListeners();
    this.loadSamplePreset('diagram');
  }

  private initDOM() {
    this.dropZone = document.getElementById('image-drop-zone');
    this.fileInput = document.getElementById('image-file-input') as HTMLInputElement | null;
    this.browseBtn = document.getElementById('browse-files-btn');
    this.canvasContainer = document.getElementById('image-canvas-container');
    this.canvas = document.getElementById('vision-visualizer-canvas') as HTMLCanvasElement | null;
    this.filenameLabel = document.getElementById('image-filename-label');
    this.dimBadge = document.getElementById('image-dim-badge');
    this.removeImgBtn = document.getElementById('remove-image-btn');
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
    this.browseBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.fileInput?.click();
    });

    this.dropZone?.addEventListener('click', () => {
      this.fileInput?.click();
    });

    this.fileInput?.addEventListener('change', (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) this.handleFile(file);
    });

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
    });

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
      });
    });

    this.gridCheckbox?.addEventListener('change', (e) => {
      this.showGrid = (e.target as HTMLInputElement).checked;
      this.redrawCanvas();
    });

    this.numbersCheckbox?.addEventListener('change', (e) => {
      this.showGridNumbers = (e.target as HTMLInputElement).checked;
      this.redrawCanvas();
    });

    ['dragenter', 'dragover'].forEach((eventName) => {
      this.dropZone?.addEventListener(eventName, (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.dropZone?.classList.add('border-[#171717]', 'bg-[#fafafa]');
      });
    });

    ['dragleave', 'drop'].forEach((eventName) => {
      this.dropZone?.addEventListener(eventName, (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.dropZone?.classList.remove('border-[#171717]', 'bg-[#fafafa]');
      });
    });

    this.dropZone?.addEventListener('drop', (e: DragEvent) => {
      const file = e.dataTransfer?.files?.[0];
      if (file) this.handleFile(file);
    });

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
    });

    this.removeImgBtn?.addEventListener('click', () => {
      this.loadedImage = null;
      if (this.canvasContainer) this.canvasContainer.classList.add('hidden');
      if (this.dropZone) this.dropZone.classList.remove('hidden');
      this.resetStats();
    });

    this.sampleBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.sampleMenu?.classList.toggle('hidden');
    });

    document.addEventListener('click', () => {
      this.sampleMenu?.classList.add('hidden');
    });

    document.querySelectorAll('.sample-img-item').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const preset = (e.currentTarget as HTMLElement).dataset.preset;
        if (preset) this.loadSamplePreset(preset);
      });
    });

    window.addEventListener('resize', () => {
      this.redrawCanvas();
    });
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

  private loadSamplePreset(preset: string) {
    let w = 1920;
    let h = 1080;
    let title = 'Architecture Diagram';

    if (preset === 'photo') {
      w = 2048;
      h = 1536;
      title = 'High-Res Photograph';
    } else if (preset === 'square') {
      w = 512;
      h = 512;
      title = 'Square Avatar';
    }

    const dummyCanvas = document.createElement('canvas');
    dummyCanvas.width = w;
    dummyCanvas.height = h;
    const ctx = dummyCanvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createLinearGradient(0, 0, w, h);
      if (preset === 'diagram') {
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(1, '#fafafa');
      } else if (preset === 'photo') {
        grad.addColorStop(0, '#0070f3');
        grad.addColorStop(0.5, '#7928ca');
        grad.addColorStop(1, '#ff0080');
      } else {
        grad.addColorStop(0, '#50e3c2');
        grad.addColorStop(1, '#00dfd8');
      }

      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = 'rgba(23, 23, 23, 0.1)';
      ctx.lineWidth = 2;
      for (let x = 0; x < w; x += 120) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += 120) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      ctx.fillStyle = preset === 'photo' ? '#ffffff' : '#171717';
      ctx.font = `bold ${Math.floor(w * 0.032)}px Geist, sans-serif`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText('LLM Matrix Lab Vision Sample: ' + preset.toUpperCase(), 80, 80);

      ctx.fillStyle = preset === 'photo' ? 'rgba(255, 255, 255, 0.8)' : '#666666';
      ctx.font = `${Math.floor(w * 0.02)}px Geist Mono, monospace`;
      ctx.fillText('Resolution: ' + w + ' × ' + h + ' px', 80, 80 + Math.floor(w * 0.04));
    }

    const img = new Image();
    img.onload = () => {
      this.loadedImage = img;
      this.imageFileName = 'sample-' + preset + '.png';
      if (this.dropZone) this.dropZone.classList.add('hidden');
      if (this.canvasContainer) this.canvasContainer.classList.remove('hidden');
      if (this.filenameLabel) this.filenameLabel.textContent = title;
      if (this.dimBadge) this.dimBadge.textContent = w + 'x' + h;
      this.processImage();
    };
    img.src = dummyCanvas.toDataURL();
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

function initImageTokenMatrix() {
  if (document.getElementById('vision-visualizer-canvas')) {
    new ImageTokenMatrixApp();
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
