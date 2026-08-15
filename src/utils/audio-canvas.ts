// src/utils/audio-canvas.ts
import type { AudioTokenResult, AudioTokenSegment } from './audio-tokenizer';

export interface DrawAudioOptions {
  audioBuffer?: AudioBuffer | null;
  result: AudioTokenResult;
  currentTime: number; // in seconds
  hoverSegmentIndex: number | null;
  showSlices: boolean;
  showTimeline: boolean;
}

export function drawAudioCanvas(
  canvas: HTMLCanvasElement,
  options: DrawAudioOptions
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const rect = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  const width = Math.max(300, Math.floor(rect.width || 800));
  const height = Math.max(140, Math.floor(rect.height || 180));

  if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
    canvas.width = width * dpr;
    canvas.height = height * dpr;
  }

  ctx.save();
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, width, height);

  // Background subtle gradient
  const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
  bgGrad.addColorStop(0, '#ffffff');
  bgGrad.addColorStop(1, '#fafafa');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  const duration = Math.max(0.1, options.result.durationSeconds);
  const paddingBottom = options.showTimeline ? 24 : 8;
  const waveformHeight = height - paddingBottom - 8;
  const centerY = 8 + waveformHeight / 2;

  // 1. Draw Waveform
  let channelData: Float32Array | null = null;
  if (options.audioBuffer && options.audioBuffer.length > 0) {
    channelData = options.audioBuffer.getChannelData(0);
  }

  const numBars = Math.floor(width / 3.5);
  const barWidth = 2.2;
  const barGap = (width - numBars * barWidth) / Math.max(1, numBars - 1);

  for (let i = 0; i < numBars; i++) {
    const x = i * (barWidth + barGap);
    const timeAtX = (i / numBars) * duration;

    let peak = 0.15;
    if (channelData && options.audioBuffer) {
      const startSample = Math.floor((timeAtX / duration) * channelData.length);
      const endSample = Math.floor(((timeAtX + duration / numBars) / duration) * channelData.length);
      let maxVal = 0;
      const step = Math.max(1, Math.floor((endSample - startSample) / 20));
      for (let s = startSample; s < Math.min(channelData.length, endSample); s += step) {
        const val = Math.abs(channelData[s]);
        if (val > maxVal) maxVal = val;
      }
      peak = Math.max(0.04, Math.min(1.0, maxVal));
    } else {
      peak = 0.15 + 0.65 * Math.abs(Math.sin(i * 0.15) * Math.cos(i * 0.08));
    }

    const barH = Math.max(4, peak * (waveformHeight * 0.88));
    const isPlayed = timeAtX <= options.currentTime;

    // Gradient bar color
    if (isPlayed) {
      ctx.fillStyle = '#171717'; // Dark primary for played portion
    } else {
      ctx.fillStyle = '#d4d4d4'; // Light mute for unplayed
    }

    ctx.beginPath();
    ctx.roundRect(x, centerY - barH / 2, barWidth, barH, 1.5);
    ctx.fill();
  }

  // 2. Draw Token Slices / Boundaries
  if (options.showSlices && options.result.segments.length > 0) {
    const segments = options.result.segments;
    const maxVisibleSegments = Math.min(segments.length, 120);

    for (let i = 0; i < maxVisibleSegments; i++) {
      const seg = segments[i];
      const startX = (seg.startTime / duration) * width;
      const endX = (seg.endTime / duration) * width;
      const sliceW = Math.max(1, endX - startX);

      // Check if hovered
      const isHovered = options.hoverSegmentIndex === seg.index;

      if (isHovered) {
        ctx.fillStyle = 'rgba(121, 40, 202, 0.22)';
        ctx.fillRect(startX, 8, sliceW, waveformHeight);

        ctx.strokeStyle = '#7928ca';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(startX, 8, sliceW, waveformHeight);
      } else if (seg.isSpecial) {
        ctx.fillStyle = 'rgba(0, 112, 243, 0.12)';
        ctx.fillRect(startX, 8, Math.max(2, sliceW), waveformHeight);
      }

      // Slice delimiter tick line
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.06)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(startX, 8);
      ctx.lineTo(startX, 8 + waveformHeight);
      ctx.stroke();
    }
  }

  // 3. Draw Timeline Ruler
  if (options.showTimeline) {
    ctx.strokeStyle = '#ebebeb';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, height - paddingBottom);
    ctx.lineTo(width, height - paddingBottom);
    ctx.stroke();

    const tickInterval = duration <= 5 ? 1 : duration <= 15 ? 2 : duration <= 30 ? 5 : 10;
    ctx.fillStyle = '#888888';
    ctx.font = '10px monospace';
    ctx.textAlign = 'center';

    for (let sec = 0; sec <= duration; sec += tickInterval) {
      const tickX = (sec / duration) * width;
      ctx.strokeStyle = '#a1a1a1';
      ctx.beginPath();
      ctx.moveTo(tickX, height - paddingBottom);
      ctx.lineTo(tickX, height - paddingBottom + 4);
      ctx.stroke();

      const mins = Math.floor(sec / 60);
      const secs = Math.floor(sec % 60);
      const timeStr = `${mins}:${secs.toString().padStart(2, '0')}`;
      ctx.fillText(timeStr, tickX, height - 4);
    }
  }

  // 4. Playback Cursor Line
  const cursorX = Math.min(width, Math.max(0, (options.currentTime / duration) * width));
  ctx.strokeStyle = '#ee0000'; // Accent playback scrubber
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cursorX, 4);
  ctx.lineTo(cursorX, height - (options.showTimeline ? paddingBottom : 4));
  ctx.stroke();

  // Playhead handle dot
  ctx.fillStyle = '#ee0000';
  ctx.beginPath();
  ctx.arc(cursorX, 6, 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}
