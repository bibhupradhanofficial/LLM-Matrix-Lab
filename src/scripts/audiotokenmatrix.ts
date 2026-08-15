// src/scripts/audiotokenmatrix.ts
import {
  AUDIO_MODELS,
  calculateAudioTokens,
  createSyntheticAudioBuffer,
  type AudioTokenResult,
  type AudioTokenSegment,
} from '../utils/audio-tokenizer';
import { drawAudioCanvas } from '../utils/audio-canvas';

class AudioTokenMatrixApp {
  private currentModel: string = 'whisper-large-v3';
  private currentDetail: 'frames' | 'codebooks' | 'chunks' = 'frames';
  private showSlices: boolean = true;
  private showTimeline: boolean = true;

  private audioCtx: AudioContext | null = null;
  private audioBuffer: AudioBuffer | null = null;
  private currentSourceNode: AudioBufferSourceNode | null = null;
  private isPlaying: boolean = false;
  private startTimeOffset: number = 0;
  private playbackStartedAt: number = 0;
  private currentPlaybackTime: number = 0;
  private animationFrameId: number | null = null;

  private isRecording: boolean = false;
  private mediaRecorder: MediaRecorder | null = null;
  private recordedChunks: Blob[] = [];

  private currentResult: AudioTokenResult | null = null;
  private hoverSegmentIndex: number | null = null;
  private audioFileName: string = 'speech-sample.wav';

  // DOM references
  private dropZone: HTMLElement | null = null;
  private fileInput: HTMLInputElement | null = null;
  private browseBtn: HTMLElement | null = null;
  private canvas: HTMLCanvasElement | null = null;
  private waveformWrapper: HTMLElement | null = null;
  private filenameDisplay: HTMLElement | null = null;
  private formatBadge: HTMLElement | null = null;
  private playTimer: HTMLElement | null = null;
  private playPauseBtn: HTMLElement | null = null;
  private playIcon: HTMLElement | null = null;
  private pauseIcon: HTMLElement | null = null;
  private playBtnText: HTMLElement | null = null;
  private audioRateBadge: HTMLElement | null = null;

  private modelSelect: HTMLSelectElement | null = null;
  private showSlicesCheckbox: HTMLInputElement | null = null;
  private recordBtn: HTMLElement | null = null;
  private recordDot: HTMLElement | null = null;
  private recordBtnLabel: HTMLElement | null = null;
  private sampleBtn: HTMLElement | null = null;
  private sampleMenu: HTMLElement | null = null;
  private clearBtn: HTMLElement | null = null;

  // Stats
  private statTotalTokens: HTMLElement | null = null;
  private statDuration: HTMLElement | null = null;
  private statSamplerate: HTMLElement | null = null;
  private statCost: HTMLElement | null = null;

  // Technical specs
  private specArchitecture: HTMLElement | null = null;
  private specHopSize: HTMLElement | null = null;
  private specSampleRate: HTMLElement | null = null;
  private specChunking: HTMLElement | null = null;

  // Outputs
  private tokenSegmentsDisplay: HTMLElement | null = null;
  private tokenIdsDisplay: HTMLElement | null = null;
  private hoverInfo: HTMLElement | null = null;
  private copyTokensBtn: HTMLElement | null = null;
  private copyTokensLabel: HTMLElement | null = null;
  private exportJsonBtn: HTMLElement | null = null;
  private copyTimestampsBtn: HTMLElement | null = null;

  constructor() {
    this.initDOM();
    this.attachEventListeners();
    this.loadSamplePreset('speech');
  }

  private initDOM() {
    this.dropZone = document.getElementById('audio-drop-zone');
    this.fileInput = document.getElementById('audio-file-input') as HTMLInputElement | null;
    this.browseBtn = document.getElementById('browse-audio-btn');
    this.canvas = document.getElementById('audio-waveform-canvas') as HTMLCanvasElement | null;
    this.waveformWrapper = document.getElementById('waveform-canvas-wrapper');
    this.filenameDisplay = document.getElementById('audio-filename-display');
    this.formatBadge = document.getElementById('audio-format-badge');
    this.playTimer = document.getElementById('audio-play-timer');
    this.playPauseBtn = document.getElementById('audio-play-pause-btn');
    this.playIcon = document.getElementById('play-icon');
    this.pauseIcon = document.getElementById('pause-icon');
    this.playBtnText = document.getElementById('play-btn-text');
    this.audioRateBadge = document.getElementById('audio-rate-badge');

    this.modelSelect = document.getElementById('audio-model-select') as HTMLSelectElement | null;
    this.showSlicesCheckbox = document.getElementById('show-audio-slices-checkbox') as HTMLInputElement | null;
    this.recordBtn = document.getElementById('audio-record-mic-btn');
    this.recordDot = document.getElementById('record-dot');
    this.recordBtnLabel = document.getElementById('record-btn-label');
    this.sampleBtn = document.getElementById('sample-audio-btn');
    this.sampleMenu = document.getElementById('sample-audio-menu');
    this.clearBtn = document.getElementById('audio-clear-btn');

    this.statTotalTokens = document.getElementById('audio-stat-total-tokens');
    this.statDuration = document.getElementById('audio-stat-duration');
    this.statSamplerate = document.getElementById('audio-stat-samplerate');
    this.statCost = document.getElementById('audio-stat-cost');

    this.specArchitecture = document.getElementById('spec-architecture');
    this.specHopSize = document.getElementById('spec-hop-size');
    this.specSampleRate = document.getElementById('spec-sample-rate');
    this.specChunking = document.getElementById('spec-chunking');

    this.tokenSegmentsDisplay = document.getElementById('audio-token-segments-display');
    this.tokenIdsDisplay = document.getElementById('audio-token-ids-display');
    this.hoverInfo = document.getElementById('audio-hover-info');
    this.copyTokensBtn = document.getElementById('copy-audio-tokens-btn');
    this.copyTokensLabel = document.getElementById('copy-tokens-label');
    this.exportJsonBtn = document.getElementById('export-audio-json-btn');
    this.copyTimestampsBtn = document.getElementById('copy-audio-timestamps-btn');

    if (this.modelSelect) this.currentModel = this.modelSelect.value;
    if (this.showSlicesCheckbox) this.showSlices = this.showSlicesCheckbox.checked;
  }

  private getAudioContext(): AudioContext {
    if (!this.audioCtx) {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      this.audioCtx = new AudioCtxClass();
    }
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
    return this.audioCtx;
  }

  private attachEventListeners() {
    this.browseBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.fileInput?.click();
    });

    this.dropZone?.addEventListener('click', () => {
      this.fileInput?.click();
    });

    this.dropZone?.addEventListener('dragover', (e) => {
      e.preventDefault();
      this.dropZone?.classList.add('border-[#171717]', 'bg-[#fafafa]');
    });

    this.dropZone?.addEventListener('dragleave', (e) => {
      e.preventDefault();
      this.dropZone?.classList.remove('border-[#171717]', 'bg-[#fafafa]');
    });

    this.dropZone?.addEventListener('drop', (e) => {
      e.preventDefault();
      this.dropZone?.classList.remove('border-[#171717]', 'bg-[#fafafa]');
      const file = e.dataTransfer?.files?.[0];
      if (file) this.handleAudioFile(file);
    });

    this.fileInput?.addEventListener('change', (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) this.handleAudioFile(file);
    });

    // Model selection
    this.modelSelect?.addEventListener('change', (e) => {
      this.currentModel = (e.target as HTMLSelectElement).value;
      this.processAudio();
    });

    // Detail mode buttons
    document.querySelectorAll('.audio-detail-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const detail = (e.currentTarget as HTMLElement).dataset.detail as 'frames' | 'codebooks' | 'chunks';
        if (detail) {
          this.currentDetail = detail;
          this.updateDetailButtonsUI(detail);
          this.processAudio();
        }
      });
    });

    // Toggle Slices
    this.showSlicesCheckbox?.addEventListener('change', (e) => {
      this.showSlices = (e.target as HTMLInputElement).checked;
      this.renderCanvas();
    });

    // Sample audio dropdown menu
    this.sampleBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.sampleMenu?.classList.toggle('hidden');
    });

    document.addEventListener('click', (e) => {
      if (this.sampleMenu && !this.sampleMenu.contains(e.target as Node) && e.target !== this.sampleBtn) {
        this.sampleMenu.classList.add('hidden');
      }
    });

    document.querySelectorAll('.sample-audio-item').forEach((item) => {
      item.addEventListener('click', (e) => {
        const preset = (e.currentTarget as HTMLElement).dataset.preset as any;
        if (preset) {
          this.sampleMenu?.classList.add('hidden');
          this.loadSamplePreset(preset);
        }
      });
    });

    // Clear
    this.clearBtn?.addEventListener('click', () => {
      this.stopPlayback();
      this.loadSamplePreset('speech');
    });

    // Play/Pause
    this.playPauseBtn?.addEventListener('click', () => {
      this.togglePlayback();
    });

    // Waveform click to seek
    this.waveformWrapper?.addEventListener('click', (e) => {
      if (!this.canvas || !this.currentResult) return;
      const rect = this.canvas.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const ratio = Math.max(0, Math.min(1, clickX / rect.width));
      const targetTime = ratio * this.currentResult.durationSeconds;
      this.seekTo(targetTime);
    });

    // Microphone Recording
    this.recordBtn?.addEventListener('click', () => {
      this.toggleRecording();
    });

    // Copy IDs
    this.copyTokensBtn?.addEventListener('click', () => {
      if (!this.currentResult) return;
      const ids = this.currentResult.tokenIds.join(', ');
      navigator.clipboard.writeText(ids).then(() => {
        if (this.copyTokensLabel) this.copyTokensLabel.textContent = 'Copied!';
        setTimeout(() => {
          if (this.copyTokensLabel) this.copyTokensLabel.textContent = 'Copy IDs';
        }, 2000);
      });
    });

    // Copy Timestamps
    this.copyTimestampsBtn?.addEventListener('click', () => {
      if (!this.currentResult) return;
      const rows = this.currentResult.segments
        .map((s) => `[${s.startTime.toFixed(2)}s - ${s.endTime.toFixed(2)}s] ${s.tokenText} (ID: ${s.tokenId})`)
        .join('\n');
      navigator.clipboard.writeText(rows).then(() => {
        const btn = this.copyTimestampsBtn?.querySelector('span');
        if (btn) btn.textContent = 'Copied Timestamps!';
        setTimeout(() => {
          if (btn) btn.textContent = 'Copy Timestamps';
        }, 2000);
      });
    });

    // Export JSON
    this.exportJsonBtn?.addEventListener('click', () => {
      if (!this.currentResult) return;
      const exportObj = {
        filename: this.audioFileName,
        model: this.currentResult.modelName,
        durationSeconds: this.currentResult.durationSeconds,
        totalTokens: this.currentResult.totalTokens,
        tokensPerSecond: this.currentResult.tokensPerSecond,
        sampleRate: this.currentResult.sampleRate,
        channels: this.currentResult.channels,
        tokenIds: this.currentResult.tokenIds,
        segments: this.currentResult.segments.map((s) => ({
          index: s.index,
          token: s.tokenText,
          id: s.tokenId,
          start: s.startTime,
          end: s.endTime,
          isSpecial: s.isSpecial || false,
        })),
      };
      const blob = new Blob([JSON.stringify(exportObj, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `audio-tokens-${this.currentModel}.json`;
      a.click();
      URL.revokeObjectURL(url);
    });

    // Resize listener for canvas
    window.addEventListener('resize', () => {
      this.renderCanvas();
    });
  }

  private updateDetailButtonsUI(activeDetail: 'frames' | 'codebooks' | 'chunks') {
    document.querySelectorAll('.audio-detail-btn').forEach((btn) => {
      const detail = (btn as HTMLElement).dataset.detail;
      if (detail === activeDetail) {
        btn.className = 'audio-detail-btn rounded-lg bg-white px-3 py-1 text-xs font-semibold text-[#171717] shadow-sm transition-all';
      } else {
        btn.className = 'audio-detail-btn rounded-lg px-3 py-1 text-xs font-medium text-[#666666] hover:text-[#171717] transition-all';
      }
    });
  }

  private loadSamplePreset(preset: 'speech' | 'dialogue' | 'melody' | 'podcast') {
    const ctx = this.getAudioContext();
    this.audioBuffer = createSyntheticAudioBuffer(ctx, preset);
    this.startTimeOffset = 0;
    this.currentPlaybackTime = 0;

    const names: Record<string, string> = {
      speech: 'english-voice-sample.wav',
      dialogue: 'conversation-dialogue.wav',
      melody: 'acoustic-melody.wav',
      podcast: 'tech-podcast-segment.wav',
    };
    this.audioFileName = names[preset] || 'sample-audio.wav';

    if (this.filenameDisplay) this.filenameDisplay.textContent = this.audioFileName;
    if (this.formatBadge) this.formatBadge.textContent = `${(this.audioBuffer.sampleRate / 1000).toFixed(1)}kHz Mono`;

    this.processAudio();
  }

  private async handleAudioFile(file: File) {
    this.audioFileName = file.name;
    if (this.filenameDisplay) this.filenameDisplay.textContent = file.name;

    try {
      const ctx = this.getAudioContext();
      const arrayBuffer = await file.arrayBuffer();
      this.audioBuffer = await ctx.decodeAudioData(arrayBuffer);

      if (this.formatBadge) {
        const rate = (this.audioBuffer.sampleRate / 1000).toFixed(1);
        const ch = this.audioBuffer.numberOfChannels === 1 ? 'Mono' : 'Stereo';
        this.formatBadge.textContent = `${rate}kHz ${ch}`;
      }

      this.startTimeOffset = 0;
      this.currentPlaybackTime = 0;
      this.processAudio();
    } catch (err) {
      console.error('Failed to decode audio file', err);
      alert('Unable to decode this audio file. Please try a standard MP3, WAV, or AAC file.');
    }
  }

  private async toggleRecording() {
    if (this.isRecording) {
      this.stopRecording();
    } else {
      await this.startRecording();
    }
  }

  private async startRecording() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.mediaRecorder = new MediaRecorder(stream);
      this.recordedChunks = [];

      this.mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) this.recordedChunks.push(e.data);
      };

      this.mediaRecorder.onstop = async () => {
        const blob = new Blob(this.recordedChunks, { type: 'audio/webm' });
        const file = new File([blob], 'mic-recording.webm', { type: 'audio/webm' });
        await this.handleAudioFile(file);
      };

      this.mediaRecorder.start(100);
      this.isRecording = true;

      if (this.recordBtnLabel) this.recordBtnLabel.textContent = 'Stop Recording';
      if (this.recordDot) this.recordDot.classList.add('animate-ping');
      if (this.recordBtn) this.recordBtn.classList.add('border-red-500', 'bg-red-50', 'text-red-600');
    } catch (err) {
      console.error('Microphone access error', err);
      alert('Could not access microphone. Please check your browser permissions.');
    }
  }

  private stopRecording() {
    if (this.mediaRecorder && this.isRecording) {
      this.mediaRecorder.stop();
      this.mediaRecorder.stream.getTracks().forEach((t) => t.stop());
      this.isRecording = false;

      if (this.recordBtnLabel) this.recordBtnLabel.textContent = 'Record';
      if (this.recordDot) this.recordDot.classList.remove('animate-ping');
      if (this.recordBtn) this.recordBtn.classList.remove('border-red-500', 'bg-red-50', 'text-red-600');
    }
  }

  private processAudio() {
    const duration = this.audioBuffer ? this.audioBuffer.duration : 4.2;
    this.currentResult = calculateAudioTokens(
      this.currentModel,
      duration,
      this.audioBuffer,
      this.currentDetail
    );

    this.updateStatsUI();
    this.updateSpecsUI();
    this.renderTokenSegments();
    this.renderTokenIds();
    this.renderCanvas();
    this.updatePlayTimer();
  }

  private updateStatsUI() {
    if (!this.currentResult) return;
    const r = this.currentResult;

    if (this.statTotalTokens) this.statTotalTokens.textContent = r.totalTokens.toLocaleString();

    const mins = Math.floor(r.durationSeconds / 60);
    const secs = (r.durationSeconds % 60).toFixed(1);
    if (this.statDuration) this.statDuration.textContent = `${mins}:${secs.padStart(4, '0')}`;

    if (this.statSamplerate) this.statSamplerate.textContent = `${(r.sampleRate / 1000).toFixed(1)} kHz`;
    if (this.statCost) this.statCost.textContent = `~$${r.estimatedCostUsd.toFixed(4)}`;

    if (this.audioRateBadge) {
      this.audioRateBadge.textContent = `Rate: ${r.tokensPerSecond} tokens/s`;
    }
  }

  private updateSpecsUI() {
    const model = AUDIO_MODELS[this.currentModel] || AUDIO_MODELS['whisper-large-v3'];
    if (this.specArchitecture) this.specArchitecture.textContent = model.architecture;
    if (this.specHopSize) this.specHopSize.textContent = `${model.frameHopMs}ms (${Math.round(1000 / model.frameHopMs)}Hz frames)`;
    if (this.specSampleRate) this.specSampleRate.textContent = `${model.samplingRate.toLocaleString()} Hz`;
    if (this.specChunking) {
      this.specChunking.textContent = model.id === 'whisper-large-v3'
        ? '30-second fixed context windows'
        : 'Continuous streaming sequence';
    }
  }

  private renderTokenSegments() {
    if (!this.tokenSegmentsDisplay || !this.currentResult) return;
    this.tokenSegmentsDisplay.innerHTML = '';

    const segments = this.currentResult.segments;
    const fragment = document.createDocumentFragment();

    const maxDisplay = Math.min(segments.length, 300);
    for (let i = 0; i < maxDisplay; i++) {
      const seg = segments[i];
      const span = document.createElement('span');
      span.className = `token-segment ${seg.colorClass} ${seg.isSpecial ? 'font-bold underline' : ''}`;
      span.textContent = seg.tokenText + ' ';
      span.dataset.index = String(seg.index);
      span.title = `Token ID: ${seg.tokenId} | Time: ${seg.startTime.toFixed(2)}s - ${seg.endTime.toFixed(2)}s`;

      span.addEventListener('mouseenter', () => this.highlightSegment(seg.index));
      span.addEventListener('mouseleave', () => this.highlightSegment(null));
      span.addEventListener('click', () => this.seekTo(seg.startTime));

      fragment.appendChild(span);
    }

    if (segments.length > maxDisplay) {
      const more = document.createElement('span');
      more.className = 'text-[#888888] text-[11px] italic block pt-2';
      more.textContent = `… and ${segments.length - maxDisplay} more acoustic tokens`;
      fragment.appendChild(more);
    }

    this.tokenSegmentsDisplay.appendChild(fragment);
  }

  private renderTokenIds() {
    if (!this.tokenIdsDisplay || !this.currentResult) return;
    this.tokenIdsDisplay.innerHTML = '';

    const segments = this.currentResult.segments;
    const fragment = document.createDocumentFragment();

    const maxDisplay = Math.min(segments.length, 180);
    for (let i = 0; i < maxDisplay; i++) {
      const seg = segments[i];
      const chip = document.createElement('div');
      chip.className = 'token-id-chip';
      chip.textContent = String(seg.tokenId);
      chip.dataset.index = String(seg.index);

      chip.addEventListener('mouseenter', () => {
        this.highlightSegment(seg.index);
        if (this.hoverInfo) {
          this.hoverInfo.textContent = `ID ${seg.tokenId}: "${seg.tokenText}" (${seg.startTime.toFixed(2)}s)`;
        }
      });

      chip.addEventListener('mouseleave', () => {
        this.highlightSegment(null);
        if (this.hoverInfo) this.hoverInfo.textContent = '';
      });

      chip.addEventListener('click', () => this.seekTo(seg.startTime));

      fragment.appendChild(chip);
    }

    if (segments.length > maxDisplay) {
      const more = document.createElement('span');
      more.className = 'text-[#888888] text-[11px] italic self-center pl-1';
      more.textContent = `+${segments.length - maxDisplay} more`;
      fragment.appendChild(more);
    }

    this.tokenIdsDisplay.appendChild(fragment);
  }

  private highlightSegment(index: number | null) {
    this.hoverSegmentIndex = index;

    // Update segment tokens DOM
    document.querySelectorAll('#audio-token-segments-display .token-segment').forEach((el) => {
      const idx = Number((el as HTMLElement).dataset.index);
      if (index !== null && idx === index) {
        el.classList.add('is-active');
      } else {
        el.classList.remove('is-active');
      }
    });

    // Update chip tokens DOM
    document.querySelectorAll('#audio-token-ids-display .token-id-chip').forEach((el) => {
      const idx = Number((el as HTMLElement).dataset.index);
      if (index !== null && idx === index) {
        el.classList.add('is-active');
      } else {
        el.classList.remove('is-active');
      }
    });

    this.renderCanvas();
  }

  private renderCanvas() {
    if (!this.canvas || !this.currentResult) return;
    drawAudioCanvas(this.canvas, {
      audioBuffer: this.audioBuffer,
      result: this.currentResult,
      currentTime: this.currentPlaybackTime,
      hoverSegmentIndex: this.hoverSegmentIndex,
      showSlices: this.showSlices,
      showTimeline: this.showTimeline,
    });
  }

  private togglePlayback() {
    if (this.isPlaying) {
      this.pausePlayback();
    } else {
      this.startPlayback();
    }
  }

  private startPlayback() {
    if (!this.audioBuffer) return;
    const ctx = this.getAudioContext();

    this.stopSourceNode();

    this.currentSourceNode = ctx.createBufferSource();
    this.currentSourceNode.buffer = this.audioBuffer;
    this.currentSourceNode.connect(ctx.destination);

    const offset = Math.min(this.currentPlaybackTime, this.audioBuffer.duration);
    this.startTimeOffset = offset;
    this.playbackStartedAt = ctx.currentTime;

    this.currentSourceNode.start(0, offset);
    this.isPlaying = true;

    this.currentSourceNode.onended = () => {
      if (this.isPlaying && this.currentPlaybackTime >= (this.audioBuffer?.duration || 0) - 0.05) {
        this.stopPlayback();
      }
    };

    this.updatePlayBtnUI();
    this.runPlaybackLoop();
  }

  private pausePlayback() {
    this.stopSourceNode();
    this.isPlaying = false;
    this.updatePlayBtnUI();
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  private stopPlayback() {
    this.stopSourceNode();
    this.isPlaying = false;
    this.currentPlaybackTime = 0;
    this.startTimeOffset = 0;
    this.updatePlayBtnUI();
    this.updatePlayTimer();
    this.renderCanvas();
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  private stopSourceNode() {
    if (this.currentSourceNode) {
      try {
        this.currentSourceNode.stop();
        this.currentSourceNode.disconnect();
      } catch {}
      this.currentSourceNode = null;
    }
  }

  private seekTo(targetTime: number) {
    const duration = this.audioBuffer ? this.audioBuffer.duration : (this.currentResult?.durationSeconds || 1);
    this.currentPlaybackTime = Math.max(0, Math.min(duration, targetTime));
    this.startTimeOffset = this.currentPlaybackTime;

    if (this.isPlaying) {
      this.startPlayback();
    } else {
      this.updatePlayTimer();
      this.renderCanvas();
    }
  }

  private runPlaybackLoop() {
    if (!this.isPlaying || !this.audioCtx || !this.audioBuffer) return;

    const elapsed = this.audioCtx.currentTime - this.playbackStartedAt;
    this.currentPlaybackTime = Math.min(this.audioBuffer.duration, this.startTimeOffset + elapsed);

    this.updatePlayTimer();
    this.renderCanvas();

    if (this.currentPlaybackTime >= this.audioBuffer.duration) {
      this.stopPlayback();
      return;
    }

    this.animationFrameId = requestAnimationFrame(() => this.runPlaybackLoop());
  }

  private updatePlayBtnUI() {
    if (this.isPlaying) {
      this.playIcon?.classList.add('hidden');
      this.pauseIcon?.classList.remove('hidden');
      if (this.playBtnText) this.playBtnText.textContent = 'Pause Audio';
    } else {
      this.playIcon?.classList.remove('hidden');
      this.pauseIcon?.classList.add('hidden');
      if (this.playBtnText) this.playBtnText.textContent = 'Play Audio';
    }
  }

  private updatePlayTimer() {
    if (!this.playTimer || !this.currentResult) return;
    const curMins = Math.floor(this.currentPlaybackTime / 60);
    const curSecs = (this.currentPlaybackTime % 60).toFixed(1);
    const totMins = Math.floor(this.currentResult.durationSeconds / 60);
    const totSecs = (this.currentResult.durationSeconds % 60).toFixed(1);

    this.playTimer.textContent = `${curMins}:${curSecs.padStart(4, '0')} / ${totMins}:${totSecs.padStart(4, '0')}`;
  }
}

// Instantiate on client
if (typeof window !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
    new AudioTokenMatrixApp();
  });
}
