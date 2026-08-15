// src/utils/audio-tokenizer.ts

export interface AudioModelConfig {
  id: string;
  name: string;
  provider: 'openai' | 'meta' | 'google' | 'descript';
  description: string;
  tokensPerSecond: number;
  frameHopMs: number; // e.g. 20ms
  codebooks?: number; // RVQ depth
  specialTokens: string[];
  costPerMinute: number; // estimated USD per 60s
  samplingRate: number; // target audio Hz
  architecture: string;
}

export const AUDIO_MODELS: Record<string, AudioModelConfig> = {
  'whisper-large-v3': {
    id: 'whisper-large-v3',
    name: 'OpenAI Whisper (Large-v3 / Turbo)',
    provider: 'openai',
    description: '128-bin Mel Spectrogram downsampled by 2x Conv1D into 50 acoustic tokens/sec with 30s chunking.',
    tokensPerSecond: 50,
    frameHopMs: 20,
    specialTokens: ['<|startoftranscript|>', '<|en|>', '<|transcribe|>', '<|notimestamps|>'],
    costPerMinute: 0.006, // $0.006 / min
    samplingRate: 16000,
    architecture: 'Encoder-Decoder Transformer (128-Mel Bins, 2x Conv1D, 50Hz)',
  },
  'gpt-4o-audio': {
    id: 'gpt-4o-audio',
    name: 'OpenAI GPT-4o Audio / Realtime',
    provider: 'openai',
    description: 'Multimodal continuous/discrete acoustic frames at ~25 tokens/sec for native voice conversation.',
    tokensPerSecond: 25,
    frameHopMs: 40,
    specialTokens: ['<|audio_start|>', '<|audio_turn|>', '<|audio_end|>'],
    costPerMinute: 0.06, // ~$0.06 / min input
    samplingRate: 24000,
    architecture: 'Multimodal Tokenizer (40ms Acoustic Strides)',
  },
  'encodec-24khz': {
    id: 'encodec-24khz',
    name: 'Meta EnCodec (24kHz / 6kbps RVQ)',
    provider: 'meta',
    description: 'Residual Vector Quantization (RVQ) codec producing 75 frames/sec across 8 codebook hierarchies (600 tokens/sec).',
    tokensPerSecond: 600, // 75 frames * 8 codebooks
    frameHopMs: 13.33,
    codebooks: 8,
    specialTokens: ['<|audio_stream_start|>', '<|encodec_sync|>'],
    costPerMinute: 0.003,
    samplingRate: 24000,
    architecture: 'Conv-Autoencoder + 8-Level RVQ Codebooks (75Hz)',
  },
  'wav2vec2-hubert': {
    id: 'wav2vec2-hubert',
    name: 'Meta Wav2Vec 2.0 / HuBERT',
    provider: 'meta',
    description: 'Self-supervised CNN feature extractor with 20ms stride and K-means discrete speech unit quantization (50 tokens/sec).',
    tokensPerSecond: 50,
    frameHopMs: 20,
    specialTokens: ['<s>', '</s>', '<pad>', '<unk>'],
    costPerMinute: 0.004,
    samplingRate: 16000,
    architecture: 'Temporal CNN + Gumbel-Softmax / K-Means Clusters',
  },
  'dac-44khz': {
    id: 'dac-44khz',
    name: 'Descript Audio Codec (DAC 44.1kHz)',
    provider: 'descript',
    description: 'High-fidelity neural audio codec: 86 frames/sec across 9 RVQ codebooks (774 tokens/sec) for studio-grade audio.',
    tokensPerSecond: 774, // 86 frames * 9 codebooks
    frameHopMs: 11.6,
    codebooks: 9,
    specialTokens: ['<|dac_header|>', '<|dac_eos|>'],
    costPerMinute: 0.005,
    samplingRate: 44100,
    architecture: 'Snake-Activated SnakeConv + 9-Level RVQ (86Hz)',
  },
  'gemini-audio': {
    id: 'gemini-audio',
    name: 'Google Gemini Audio / SpeechPaLM',
    provider: 'google',
    description: 'Universal Speech Model (USM) with 25Hz temporal compression and Conformer acoustic representations.',
    tokensPerSecond: 25,
    frameHopMs: 40,
    specialTokens: ['<|speech_start|>', '<|speech_end|>'],
    costPerMinute: 0.04,
    samplingRate: 16000,
    architecture: 'Conformer + Best-RQ Feature Quantizer (25Hz)',
  },
};

export interface AudioTokenSegment {
  index: number;
  tokenText: string;
  tokenId: number;
  startTime: number;
  endTime: number;
  colorClass: string;
  isSpecial?: boolean;
  codebookIndex?: number;
  energyLevel?: number; // 0..1 normalized acoustic intensity
}

export interface AudioTokenResult {
  modelId: string;
  modelName: string;
  durationSeconds: number;
  totalTokens: number;
  acousticTokens: number;
  specialTokenCount: number;
  tokensPerSecond: number;
  estimatedCostUsd: number;
  segments: AudioTokenSegment[];
  tokenIds: number[];
  chunkCount: number; // e.g. 30s chunks
  sampleRate: number;
  channels: number;
}

export function calculateAudioTokens(
  modelId: string,
  durationSeconds: number,
  audioBuffer?: AudioBuffer | null,
  viewDetail: 'frames' | 'codebooks' | 'chunks' = 'frames'
): AudioTokenResult {
  const model = AUDIO_MODELS[modelId] || AUDIO_MODELS['whisper-large-v3'];
  const safeDuration = Math.max(0.1, durationSeconds);
  const sampleRate = audioBuffer?.sampleRate || model.samplingRate;
  const channels = audioBuffer?.numberOfChannels || 1;

  let acousticTokens = 0;
  let specialTokenCount = model.specialTokens.length;
  let segments: AudioTokenSegment[] = [];
  let tokenIds: number[] = [];
  const chunkDuration = 30.0;
  const chunkCount = Math.ceil(safeDuration / chunkDuration);

  // Extract channel samples for energy calculation if available
  let channelData: Float32Array | null = null;
  if (audioBuffer && audioBuffer.length > 0) {
    channelData = audioBuffer.getChannelData(0);
  }

  const baseHash = (str: string) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = (hash << 5) - hash + str.charCodeAt(i);
      hash |= 0;
    }
    return Math.abs(hash);
  };

  const getEnergyAtTime = (startSec: number, endSec: number): number => {
    if (!channelData || !audioBuffer) {
      // Simulate synthetic energy variation
      return 0.2 + 0.6 * Math.abs(Math.sin(startSec * 3.5 + Math.cos(endSec * 2.1)));
    }
    const startSample = Math.floor(startSec * audioBuffer.sampleRate);
    const endSample = Math.min(channelData.length, Math.floor(endSec * audioBuffer.sampleRate));
    if (startSample >= endSample) return 0.2;
    let sumSquares = 0;
    const step = Math.max(1, Math.floor((endSample - startSample) / 50));
    let count = 0;
    for (let s = startSample; s < endSample; s += step) {
      sumSquares += channelData[s] * channelData[s];
      count++;
    }
    const rms = Math.sqrt(sumSquares / Math.max(1, count));
    return Math.min(1.0, rms * 4.0);
  };

  if (modelId === 'whisper-large-v3') {
    // Whisper produces 50 frames/sec + special tokens per 30s chunk
    const framesPerSec = 50;
    const totalFrames = Math.ceil(safeDuration * framesPerSec);
    acousticTokens = totalFrames;
    specialTokenCount = model.specialTokens.length * chunkCount;

    // Special Start tokens
    model.specialTokens.forEach((st, idx) => {
      const id = 50257 + idx;
      segments.push({
        index: segments.length,
        tokenText: st,
        tokenId: id,
        startTime: 0,
        endTime: 0.02,
        colorClass: `token-c-${idx % 16}`,
        isSpecial: true,
      });
      tokenIds.push(id);
    });

    // Time-aligned acoustic tokens (timestamp tokens + audio frames)
    for (let i = 0; i < totalFrames; i++) {
      const startTime = i / framesPerSec;
      const endTime = Math.min(safeDuration, (i + 1) / framesPerSec);
      const energy = getEnergyAtTime(startTime, endTime);
      const quantizedUnit = 50364 + (Math.floor(energy * 1000) % 500);

      // Add time marker token every second
      const isSecBoundary = i % framesPerSec === 0;
      const tokenText = isSecBoundary
        ? `<|${startTime.toFixed(2)}|>`
        : `[Whisper-Frame-${i}]`;

      segments.push({
        index: segments.length,
        tokenText,
        tokenId: quantizedUnit,
        startTime,
        endTime,
        colorClass: `token-c-${(i + 4) % 16}`,
        isSpecial: isSecBoundary,
        energyLevel: energy,
      });
      tokenIds.push(quantizedUnit);
    }
  } else if (modelId === 'encodec-24khz' || modelId === 'dac-44khz') {
    // RVQ models: Codebooks x Time-frames
    const numCodebooks = model.codebooks || 8;
    const frameRate = modelId === 'dac-44khz' ? 86 : 75;
    const totalTimeFrames = Math.ceil(safeDuration * frameRate);
    acousticTokens = totalTimeFrames * numCodebooks;

    // Special header
    model.specialTokens.forEach((st, idx) => {
      const id = 100000 + idx;
      segments.push({
        index: segments.length,
        tokenText: st,
        tokenId: id,
        startTime: 0,
        endTime: 0.01,
        colorClass: `token-c-${idx % 16}`,
        isSpecial: true,
      });
      tokenIds.push(id);
    });

    if (viewDetail === 'codebooks') {
      // Detailed multi-codebook token inspection
      for (let t = 0; t < totalTimeFrames; t++) {
        const startTime = t / frameRate;
        const endTime = Math.min(safeDuration, (t + 1) / frameRate);
        const energy = getEnergyAtTime(startTime, endTime);

        for (let cb = 0; cb < numCodebooks; cb++) {
          const codeVal = (Math.floor(energy * 1024) + cb * 127 + t) % 1024;
          const id = cb * 1024 + codeVal;
          segments.push({
            index: segments.length,
            tokenText: `CB${cb + 1}:${codeVal}`,
            tokenId: id,
            startTime,
            endTime,
            codebookIndex: cb,
            colorClass: `token-c-${(cb + t) % 16}`,
            energyLevel: energy,
          });
          tokenIds.push(id);
        }
      }
    } else {
      // Time-frame aggregated tokens
      for (let t = 0; t < totalTimeFrames; t++) {
        const startTime = t / frameRate;
        const endTime = Math.min(safeDuration, (t + 1) / frameRate);
        const energy = getEnergyAtTime(startTime, endTime);
        const frameId = (Math.floor(energy * 8192) + t) % 8192;

        segments.push({
          index: segments.length,
          tokenText: `[RVQ-Frame-${t}]`,
          tokenId: frameId,
          startTime,
          endTime,
          colorClass: `token-c-${t % 16}`,
          energyLevel: energy,
        });
        tokenIds.push(frameId);
      }
    }
  } else {
    // GPT-4o Audio / Wav2Vec / Gemini Audio
    const framesPerSec = model.tokensPerSecond;
    const totalFrames = Math.ceil(safeDuration * framesPerSec);
    acousticTokens = totalFrames;

    model.specialTokens.forEach((st, idx) => {
      const id = 150000 + idx;
      segments.push({
        index: segments.length,
        tokenText: st,
        tokenId: id,
        startTime: 0,
        endTime: 0.02,
        colorClass: `token-c-${idx % 16}`,
        isSpecial: true,
      });
      tokenIds.push(id);
    });

    for (let i = 0; i < totalFrames; i++) {
      const startTime = i / framesPerSec;
      const endTime = Math.min(safeDuration, (i + 1) / framesPerSec);
      const energy = getEnergyAtTime(startTime, endTime);
      const unitId = (baseHash(modelId) + i * 37 + Math.floor(energy * 2048)) % 32768;

      segments.push({
        index: segments.length,
        tokenText: `[Audio-${Math.round(startTime * 1000)}ms]`,
        tokenId: unitId,
        startTime,
        endTime,
        colorClass: `token-c-${(i + 2) % 16}`,
        energyLevel: energy,
      });
      tokenIds.push(unitId);
    }
  }

  const totalTokens = acousticTokens + specialTokenCount;
  const estimatedCostUsd = (safeDuration / 60) * model.costPerMinute;

  return {
    modelId,
    modelName: model.name,
    durationSeconds: safeDuration,
    totalTokens,
    acousticTokens,
    specialTokenCount,
    tokensPerSecond: Math.round(totalTokens / safeDuration),
    estimatedCostUsd,
    segments,
    tokenIds,
    chunkCount,
    sampleRate,
    channels,
  };
}

/**
 * Generate synthetic sample audio buffer directly in browser using Web Audio API
 */
export function createSyntheticAudioBuffer(
  audioCtx: AudioContext,
  preset: 'speech' | 'dialogue' | 'melody' | 'podcast'
): AudioBuffer {
  let duration = 4.5;
  let sampleRate = 24000;

  if (preset === 'speech') duration = 4.2;
  else if (preset === 'dialogue') duration = 8.6;
  else if (preset === 'melody') duration = 6.0;
  else if (preset === 'podcast') duration = 14.5;

  const buffer = audioCtx.createBuffer(1, Math.floor(duration * sampleRate), sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < data.length; i++) {
    const t = i / sampleRate;
    if (preset === 'speech') {
      // Speech formants simulation (fundamental ~130Hz with harmonics + pauses)
      const speechEnvelope = Math.max(0, Math.sin(t * 2.5 * Math.PI) * Math.cos(t * 1.2 * Math.PI));
      const f0 = 130 + 30 * Math.sin(t * 4);
      const f1 = 600;
      const f2 = 1800;
      const noise = (Math.random() * 2 - 1) * 0.05;
      data[i] = speechEnvelope * (
        0.5 * Math.sin(2 * Math.PI * f0 * t) +
        0.3 * Math.sin(2 * Math.PI * f1 * t) +
        0.15 * Math.sin(2 * Math.PI * f2 * t) +
        noise
      ) * 0.7;
    } else if (preset === 'dialogue') {
      // Two alternating voices
      const speaker = Math.sin(t * 0.8) > 0 ? 1 : 2;
      const f0 = speaker === 1 ? 120 : 210;
      const cadence = Math.abs(Math.sin(t * 6));
      data[i] = (cadence > 0.3 ? 1 : 0.05) * (
        0.6 * Math.sin(2 * Math.PI * f0 * t) +
        0.3 * Math.sin(2 * Math.PI * (f0 * 2.2) * t) +
        (Math.random() * 2 - 1) * 0.04
      ) * 0.65;
    } else if (preset === 'melody') {
      // Arpeggiated acoustic melody
      const notes = [261.63, 329.63, 392.00, 523.25, 440.00, 349.23];
      const noteIdx = Math.floor((t * 3) % notes.length);
      const freq = notes[noteIdx];
      const noteEnv = Math.exp(-((t * 3) % 1) * 3);
      data[i] = noteEnv * (
        0.7 * Math.sin(2 * Math.PI * freq * t) +
        0.2 * Math.sin(2 * Math.PI * freq * 2 * t) +
        0.1 * Math.sin(2 * Math.PI * freq * 3 * t)
      ) * 0.75;
    } else {
      // Podcast conversation with ambient dynamics
      const speechMod = Math.abs(Math.sin(t * 1.8)) * Math.abs(Math.cos(t * 0.7));
      const f0 = 145 + 15 * Math.sin(t * 3);
      data[i] = speechMod * (
        0.6 * Math.sin(2 * Math.PI * f0 * t) +
        0.25 * Math.sin(2 * Math.PI * 450 * t) +
        0.15 * Math.sin(2 * Math.PI * 1200 * t)
      ) * 0.6;
    }
  }

  return buffer;
}
