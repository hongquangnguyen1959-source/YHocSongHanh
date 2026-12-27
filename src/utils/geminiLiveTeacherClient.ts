import type { GoogleGenAI as GoogleGenAIType, LiveServerMessage } from '@google/genai';
import { MedicalFocusArea, StudyDocument } from '../types';
import { CLASSIC_BIBLIOGRAPHY } from '../data/integrativeMatrix';
import { foldVi, retrieveMedicalPassages } from './medicalRag';

export const MISSING_GEMINI_KEY_ERROR = 'MISSING_GEMINI_KEY';
export const QUOTA_EXHAUSTED_ERROR = 'QUOTA_EXHAUSTED';
export const MALE_VOICE_NAME = 'Charon';

export type LiveConnectionMode = 'ephemeral_token' | 'direct_key';

export interface GeminiLiveTeacherOptions {
  /** Prebuilt Gemini neural voice name — strictly male 'Charon' (same as PhatphapKhaitam). */
  voiceName?: string;
  systemInstruction: string;
  initialGreetingPrompt?: string;
  focusArea?: MedicalFocusArea;
  documents: StudyDocument[];
  clientApiKey?: string;
  playbackCtx: AudioContext;
  inputCtx?: AudioContext | null;
  micStream: MediaStream;
  onStatus: (status: 'connecting' | 'live' | 'closed' | 'error') => void;
  onConnectionMode?: (mode: LiveConnectionMode) => void;
  onUserTranscript: (chunk: string, final?: boolean) => void;
  onAiTranscript: (chunk: string, final?: boolean) => void;
  onAiSpeaking: (speaking: boolean) => void;
  onUserLevel: (level: number) => void;
  onError?: (err: string) => void;
  /** Optional handle from a previous session's sessionResumptionUpdate for seamless reconnect. */
  resumeHandle?: string | null;
  onSessionResumptionHandle?: (handle: string, resumable: boolean) => void;
  onTurnComplete?: () => void;
  onInterrupted?: () => void;
  onGoAway?: (timeLeft?: string) => void;
  onToolLookup?: (query: string, found: number) => void;
}

export interface GeminiLiveTeacherController {
  sendText: (text: string) => void;
  setMuted: (muted: boolean) => void;
  setSpeakerMuted: (muted: boolean) => void;
  interruptPlayback: () => void;
  close: () => void;
}

type LiveSession = Awaited<ReturnType<GoogleGenAIType['live']['connect']>>;

/**
 * Stateful phase-continuous resampler to 16kHz Int16 PCM eliminating phase jumps/clicks
 * between frames on 44.1kHz / 48kHz mobile microphones.
 * Ported from PhatphapKhaitam/src/utils/geminiLiveClient.ts.
 */
function createContinuousPcm16Resampler(targetRate = 16000) {
  let cursor = 0;
  let dcMean = 0;

  return (input: Float32Array, inputRate: number): string => {
    if (input.length === 0) return '';
    let frameSum = 0;
    for (let i = 0; i < input.length; i++) frameSum += input[i];
    dcMean = dcMean * 0.96 + (frameSum / input.length) * 0.04;

    let out: Int16Array;

    if (inputRate === targetRate) {
      out = new Int16Array(input.length);
      for (let i = 0; i < input.length; i++) {
        const s = Math.max(-1, Math.min(1, input[i] - dcMean));
        out[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
      }
    } else {
      const ratio = inputRate / targetRate;
      const halfWin = Math.max(0.5, ratio * 0.5);
      const samples: number[] = [];
      let pos = cursor;

      while (pos < input.length) {
        const lo = Math.max(0, Math.floor(pos - halfWin));
        const hi = Math.min(input.length - 1, Math.ceil(pos + halfWin));
        let acc = 0;
        let wSum = 0;
        for (let j = lo; j <= hi; j++) {
          const dist = Math.abs(j - pos);
          const w = Math.max(0, 1 - dist / (halfWin + 0.5));
          if (w > 0) {
            acc += (input[j] - dcMean) * w;
            wSum += w;
          }
        }
        const val =
          wSum > 0
            ? acc / wSum
            : input[Math.min(input.length - 1, Math.max(0, Math.floor(pos)))] - dcMean;
        samples.push(val);
        pos += ratio;
      }

      cursor = pos - input.length;

      out = new Int16Array(samples.length);
      for (let i = 0; i < samples.length; i++) {
        const s = Math.max(-1, Math.min(1, samples[i]));
        out[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
      }
    }

    const bytes = new Uint8Array(out.buffer);
    let binary = '';
    const step = 0x8000;
    for (let i = 0; i < bytes.length; i += step) {
      binary += String.fromCharCode(...bytes.subarray(i, i + step));
    }
    return btoa(binary);
  };
}

function decodeBase64Pcm24(
  base64: string,
  ctx: AudioContext,
  sampleRate = 24000
): AudioBuffer {
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const sampleCount = Math.floor(bytes.byteLength / 2);
  const view = new DataView(bytes.buffer, bytes.byteOffset, sampleCount * 2);
  const audioBuffer = ctx.createBuffer(1, sampleCount, sampleRate);
  const channel = audioBuffer.getChannelData(0);
  for (let i = 0; i < sampleCount; i++) {
    channel[i] = view.getInt16(i * 2, true) / 32768;
  }
  return audioBuffer;
}

function canAttemptTokenEndpoint(): boolean {
  if (typeof window === 'undefined') return false;
  const { protocol, hostname } = window.location;
  if (protocol !== 'http:' && protocol !== 'https:') return false;
  // Android WebView offline asset origin has no backend serverless routes
  if (hostname === 'appassets.androidplatform.net') return false;
  return true;
}

interface ResolvedAuth {
  credential: string;
  mode: LiveConnectionMode;
  modelCandidates: string[];
  apiVersion: string;
}

async function resolveLiveAuth(
  voiceName: string,
  systemInstruction: string,
  clientApiKey: string
): Promise<ResolvedAuth> {
  const trimmedKey = clientApiKey.trim();
  const defaultModels = ['gemini-4-live', 'gemini-live-1', 'gemini-3.8-live'];

  // 1. Prefer ephemeral token endpoint when deployed on Vercel (keeps server GEMINI_API_KEY private)
  if (canAttemptTokenEndpoint()) {
    const tokenAbort = new AbortController();
    const tokenTimer = window.setTimeout(() => tokenAbort.abort(), 5500);
    try {
      const tokenRes = await fetch('/api/ai/live-token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          voiceName,
          systemInstruction,
          ...(trimmedKey ? { clientApiKey: trimmedKey } : {}),
        }),
        signal: tokenAbort.signal,
      });

      const contentType = tokenRes.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const tokenData = (await tokenRes.json()) as {
          token?: string | null;
          model?: string;
          apiVersion?: string;
          missingKey?: boolean;
          error?: string;
        };

        if (tokenRes.ok && tokenData.token) {
          return {
            credential: tokenData.token,
            mode: 'ephemeral_token',
            modelCandidates: Array.from(
              new Set([tokenData.model || defaultModels[0], ...defaultModels])
            ),
            apiVersion: tokenData.apiVersion || 'v1beta',
          };
        }

        const errText = String(tokenData.error || '');
        if (tokenRes.status === 429 || /429|resource_exhausted|quota|giới hạn/i.test(errText)) {
          throw new Error(QUOTA_EXHAUSTED_ERROR);
        }

        if (tokenData.missingKey && trimmedKey.length < 15) {
          throw new Error(MISSING_GEMINI_KEY_ERROR);
        }

        // If server endpoint explicitly failed to mint a token AND user has their own key,
        // fall through to direct browser/APK WebSocket connection with clientApiKey.
      }
    } catch (err) {
      if (
        err instanceof Error &&
        (err.message === MISSING_GEMINI_KEY_ERROR || err.message === QUOTA_EXHAUSTED_ERROR)
      ) {
        throw err;
      }
      // 404 / SPA HTML fallback / offline static preview / timeout -> fall through to direct key mode
    } finally {
      window.clearTimeout(tokenTimer);
    }
  }

  // 2. Direct key mode for Android APK, standalone HTML, or static hosting with user's localStorage key
  if (trimmedKey.length >= 15) {
    return {
      credential: trimmedKey,
      mode: 'direct_key',
      modelCandidates: defaultModels,
      apiVersion: 'v1beta',
    };
  }

  throw new Error(MISSING_GEMINI_KEY_ERROR);
}

/**
 * Full-duplex Gemini Live WebSocket client for Thầy Minh Y (mirrors PhatphapKhaitam):
 * - Streams 16kHz Int16 PCM microphone audio continuously (AudioWorklet + ScriptProcessor fallback)
 * - Plays 24kHz genuine neural male voice ('Charon')
 * - Adaptive client-side barge-in interruption + live user/AI transcripts
 * - Real-time grounded tool calling (search_medical_library) across all YHCT/YHHĐ content & 30 books
 * - Supports both Vercel ephemeral tokens (/api/ai/live-token) and direct client key (Android APK)
 */
export async function connectGeminiLiveTeacherSession(
  opts: GeminiLiveTeacherOptions
): Promise<GeminiLiveTeacherController> {
  const {
    voiceName = MALE_VOICE_NAME,
    systemInstruction,
    initialGreetingPrompt,
    focusArea = 'all',
    documents,
    clientApiKey = '',
    playbackCtx,
    inputCtx: externalInputCtx,
    micStream,
    onStatus,
    onConnectionMode,
    onUserTranscript,
    onAiTranscript,
    onAiSpeaking,
    onUserLevel,
    onError,
    resumeHandle,
    onSessionResumptionHandle,
    onTurnComplete,
    onInterrupted,
    onGoAway,
    onToolLookup,
  } = opts;

  onStatus('connecting');

  const auth = await resolveLiveAuth(voiceName, systemInstruction, clientApiKey);
  onConnectionMode?.(auth.mode);

  // Dynamically import @google/genai so initial app startup stays lightweight
  const {
    ActivityHandling,
    Behavior,
    EndSensitivity,
    GoogleGenAI,
    Modality,
    StartSensitivity,
    ThinkingLevel,
    Type,
  } = await import('@google/genai');

  const resampleTo16k = createContinuousPcm16Resampler(16000);

  let userDraftDirty = false;
  let closed = false;
  let muted = false;
  let speakerMuted = false;
  let nextStartTime = playbackCtx.currentTime;
  const activeSources = new Set<AudioBufferSourceNode>();
  let speakingEndTimer: number | null = null;
  let isAiSpeakingActive = false;
  let aiStartedSpeakingAt = 0;
  let suppressAiAudioUntilTurnEnd = false;
  let suppressSafetyTimer: number | null = null;
  let bargeInHotFrames = 0;
  let noiseFloor = 0.004;
  let workletFramesReceived = 0;
  let workletWatchdog: number | null = null;
  let inputCtx: AudioContext | null = null;
  let ownsInputCtx = false;
  let workletNode: AudioWorkletNode | null = null;
  let workletBlobUrl: string | null = null;
  let processor: ScriptProcessorNode | null = null;
  let micSource: MediaStreamAudioSourceNode | null = null;
  let silentGain: GainNode | null = null;
  let sessionRef: LiveSession | null = null;

  const speakerGain = playbackCtx.createGain();
  speakerGain.gain.value = 1;
  speakerGain.connect(playbackCtx.destination);

  const clearSpeakingEndTimer = () => {
    if (speakingEndTimer !== null) {
      window.clearTimeout(speakingEndTimer);
      speakingEndTimer = null;
    }
  };

  const setAiSpeaking = (speaking: boolean) => {
    if (speaking) {
      clearSpeakingEndTimer();
      if (!isAiSpeakingActive) {
        aiStartedSpeakingAt = performance.now();
      }
    }
    if (isAiSpeakingActive === speaking) return;
    isAiSpeakingActive = speaking;
    if (!speaking) bargeInHotFrames = 0;
    onAiSpeaking(speaking);
  };

  const clearSuppressTimer = () => {
    if (suppressSafetyTimer) {
      window.clearTimeout(suppressSafetyTimer);
      suppressSafetyTimer = null;
    }
  };

  const releaseSuppression = () => {
    suppressAiAudioUntilTurnEnd = false;
    clearSuppressTimer();
  };

  const stopQueuedAudio = () => {
    for (const src of activeSources) {
      try {
        src.onended = null;
        src.stop();
        src.disconnect();
      } catch {
        // ignore
      }
    }
    activeSources.clear();
    nextStartTime = playbackCtx.currentTime;
    clearSpeakingEndTimer();
    setAiSpeaking(false);
  };

  const interruptAndSuppress = () => {
    stopQueuedAudio();
    suppressAiAudioUntilTurnEnd = true;
    clearSuppressTimer();
    suppressSafetyTimer = window.setTimeout(() => {
      suppressAiAudioUntilTurnEnd = false;
      suppressSafetyTimer = null;
    }, 1200);
    onAiTranscript('', true);
  };

  const cleanupMic = () => {
    if (workletWatchdog) {
      window.clearTimeout(workletWatchdog);
      workletWatchdog = null;
    }
    try {
      workletNode?.port.close();
      workletNode?.disconnect();
      processor?.disconnect();
      micSource?.disconnect();
      silentGain?.disconnect();
    } catch {
      // ignore
    }
    if (workletBlobUrl) {
      URL.revokeObjectURL(workletBlobUrl);
      workletBlobUrl = null;
    }
    workletNode = null;
    processor = null;
    micSource = null;
    silentGain = null;
    if (inputCtx && ownsInputCtx) {
      inputCtx.onstatechange = null;
      try {
        void inputCtx.close();
      } catch {
        // ignore
      }
    }
    inputCtx = null;
    ownsInputCtx = false;
  };

  const cleanupSpeaker = () => {
    try {
      speakerGain.disconnect();
    } catch {
      // ignore
    }
  };

  const handleMicChunk = (ch: Float32Array, sampleRate: number, session: LiveSession) => {
    if (closed || muted) {
      onUserLevel(0);
      bargeInHotFrames = 0;
      return;
    }
    let sum = 0;
    for (let i = 0; i < ch.length; i++) sum += ch[i] * ch[i];
    const rms = Math.sqrt(sum / ch.length);

    if (!isAiSpeakingActive && rms < Math.max(0.025, noiseFloor * 2.5)) {
      noiseFloor = noiseFloor * 0.94 + rms * 0.06;
    }

    onUserLevel(Math.min(1, rms * 14));

    // Adaptive client-side barge-in resists phone speaker echo & room noise
    // while cutting off cleanly on deliberate human speech.
    const bargeThreshold = Math.max(0.064, Math.min(0.125, noiseFloor * 4.8));
    const requiredFrames = 7; // ~140ms continuous voice
    const graceMs = 650;

    if (isAiSpeakingActive) {
      if (performance.now() - aiStartedSpeakingAt > graceMs) {
        if (rms > bargeThreshold) {
          bargeInHotFrames++;
          if (bargeInHotFrames >= requiredFrames) {
            bargeInHotFrames = 0;
            interruptAndSuppress();
          }
        } else {
          bargeInHotFrames = Math.max(0, bargeInHotFrames - 1);
        }
      } else {
        bargeInHotFrames = 0;
      }
    } else {
      bargeInHotFrames = 0;
    }

    try {
      const b64 = resampleTo16k(ch, sampleRate);
      if (b64) {
        session.sendRealtimeInput({
          audio: { data: b64, mimeType: 'audio/pcm;rate=16000' },
        });
      }
    } catch {
      // socket closing
    }
  };

  const attachScriptProcessorFallback = (
    ctx: AudioContext,
    src: MediaStreamAudioSourceNode,
    gain: GainNode,
    session: LiveSession
  ) => {
    if (closed || processor) return;
    try {
      processor = ctx.createScriptProcessor(1024, 1, 1);
      src.connect(processor);
      processor.connect(gain);
      processor.onaudioprocess = (e) => {
        handleMicChunk(e.inputBuffer.getChannelData(0), ctx.sampleRate, session);
      };
    } catch {
      // ignore
    }
  };

  const startMicStreaming = async (session: LiveSession) => {
    cleanupMic();
    workletFramesReceived = 0;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;

    if (externalInputCtx && externalInputCtx.state !== 'closed') {
      inputCtx = externalInputCtx;
      ownsInputCtx = false;
    } else if (playbackCtx && playbackCtx.state !== 'closed') {
      inputCtx = playbackCtx;
      ownsInputCtx = false;
    } else {
      inputCtx = new AudioCtx();
      ownsInputCtx = true;
    }

    if (ownsInputCtx) {
      inputCtx.onstatechange = () => {
        if (!closed && inputCtx && inputCtx.state !== 'closed' && inputCtx.state !== 'running') {
          void inputCtx.resume().catch(() => {});
        }
      };
    }
    if (inputCtx.state !== 'closed' && inputCtx.state !== 'running') {
      try {
        await Promise.race([
          inputCtx.resume(),
          new Promise<void>((resolve) => window.setTimeout(resolve, 1200)),
        ]);
      } catch {
        // continue gracefully
      }
    }

    const ctx = inputCtx;
    const src = ctx.createMediaStreamSource(micStream);
    const gain = ctx.createGain();
    gain.gain.value = 0;
    gain.connect(ctx.destination);
    micSource = src;
    silentGain = gain;

    let workletAttached = false;
    if (typeof AudioWorkletNode !== 'undefined' && ctx.audioWorklet) {
      try {
        const workletCode = `
          class PcmCaptureProcessor extends AudioWorkletProcessor {
            constructor() {
              super();
              this._buf = [];
              this._size = 0;
              this._target = Math.max(256, Math.round(sampleRate * 0.02));
            }
            process(inputs) {
              const input = inputs[0]?.[0];
              if (!input) return true;
              this._buf.push(new Float32Array(input));
              this._size += input.length;
              if (this._size >= this._target) {
                const out = new Float32Array(this._size);
                let offset = 0;
                for (let i = 0; i < this._buf.length; i++) {
                  out.set(this._buf[i], offset);
                  offset += this._buf[i].length;
                }
                this.port.postMessage(out, [out.buffer]);
                this._buf = [];
                this._size = 0;
              }
              return true;
            }
          }
          registerProcessor('pcm-capture-processor', PcmCaptureProcessor);
        `;
        workletBlobUrl = URL.createObjectURL(
          new Blob([workletCode], { type: 'application/javascript' })
        );
        await Promise.race([
          ctx.audioWorklet.addModule(workletBlobUrl),
          new Promise<never>((_, reject) =>
            window.setTimeout(() => reject(new Error('WORKLET_TIMEOUT')), 1200)
          ),
        ]);
        if (closed) return;
        const node = new AudioWorkletNode(ctx, 'pcm-capture-processor');
        node.port.onmessage = (ev: MessageEvent<Float32Array>) => {
          workletFramesReceived++;
          if (workletWatchdog) {
            window.clearTimeout(workletWatchdog);
            workletWatchdog = null;
          }
          if (ev.data) {
            handleMicChunk(ev.data, ctx.sampleRate, session);
          }
        };
        src.connect(node);
        node.connect(gain);
        workletNode = node;
        workletAttached = true;

        workletWatchdog = window.setTimeout(() => {
          workletWatchdog = null;
          if (!closed && workletFramesReceived === 0) {
            try {
              workletNode?.port.close();
              workletNode?.disconnect();
            } catch {
              // ignore
            }
            workletNode = null;
            attachScriptProcessorFallback(ctx, src, gain, session);
          }
        }, 450);
      } catch {
        // Fallback immediately below (important for restricted Android WebViews)
      }
    }

    if (!workletAttached && !closed) {
      attachScriptProcessorFallback(ctx, src, gain, session);
    }
  };

  const browserAi = new GoogleGenAI({
    apiKey: auth.credential,
    httpOptions: { apiVersion: auth.apiVersion },
  });

  let connectedSession: LiveSession | null = null;
  let lastConnectErr: unknown = null;

  for (const model of auth.modelCandidates) {
    if (closed) break;
    let openTimer: number | null = null;
    try {
      let opened = false;
      let setupDone = false;
      let rejectOpen: ((e: unknown) => void) | null = null;
      const openPromise = new Promise<void>((_, reject) => {
        rejectOpen = reject;
        openTimer = window.setTimeout(() => {
          if (!opened) reject(new Error('LIVE_OPEN_TIMEOUT'));
        }, 6000);
      });

      const sessPromise = browserAi.live.connect({
        model,
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName } },
          },
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.MINIMAL,
          },
          realtimeInputConfig: {
            activityHandling: ActivityHandling.START_OF_ACTIVITY_INTERRUPTS,
            automaticActivityDetection: {
              startOfSpeechSensitivity: StartSensitivity.START_SENSITIVITY_LOW,
              endOfSpeechSensitivity: EndSensitivity.END_SENSITIVITY_LOW,
              prefixPaddingMs: 320,
              silenceDurationMs: 550,
            },
          },
          inputAudioTranscription: {
            languageCodes: ['vi-VN'],
          },
          outputAudioTranscription: {
            languageCodes: ['vi-VN'],
          },
          contextWindowCompression: {
            slidingWindow: {},
          },
          sessionResumption: resumeHandle ? { handle: resumeHandle } : {},
          systemInstruction,
          tools: [
            {
              functionDeclarations: [
                {
                  name: 'search_medical_library',
                  behavior: Behavior.BLOCKING,
                  description:
                    'Tra cứu trực tiếp kho học liệu y học trong ứng dụng Y Học Song Hành: 20 chuyên khảo YHCT & YHHĐ (gồm sách từ tủ sách Y Học của người học), 300+ vị thuốc Dược điển Bensky & 32 vị Nam dược, 20 bài thuốc cổ phương (Quân-Thần-Tá-Sứ), 421 huyệt lâm sàng WHO (kèm mô hình 3D), Đổng Thị Kỳ Huyệt, Châm Cứu Giáp Ất Kinh (cấm kỵ châm/cứu), 16 hội chứng YHCT, 24 bệnh học sinh lý Guyton & 10 bệnh học BYT, 255 hoạt chất thuốc Tây y, 14 xét nghiệm chuẩn, bộ quy tắc tương tác Đông – Tây y, Thập bát phản – Thập cửu úy, Thông tư 51/2017/TT-BYT, Thiệt chẩn, 12 mạch, Ngũ hành, Tý Ngọ Lưu Chú, và 111 đầu sách y học (30 tủ sách chính + 81 sách Y Đạo Toàn Thư).',
                  parameters: {
                    type: Type.OBJECT,
                    properties: {
                      query: {
                        type: Type.STRING,
                        description:
                          'Từ khóa hoặc câu hỏi y học tiếng Việt cần tra cứu (vd: Warfarin Đan sâm, Quế chi thang, Hợp cốc LI4, phản vệ adrenalin, đái tháo đường QĐ 5481, Bình hành châm, tủ sách Y Học)',
                      },
                    },
                    required: ['query'],
                  },
                },
              ],
            },
          ],
        },
        callbacks: {
          onopen: () => {
            opened = true;
            onStatus('live');
          },
          onmessage: (message: LiveServerMessage) => {
            if (closed) return;
            if (message.setupComplete) setupDone = true;

            const resumption = message.sessionResumptionUpdate;
            if (resumption?.resumable && resumption.newHandle) {
              onSessionResumptionHandle?.(resumption.newHandle, true);
            }
            if (message.goAway) {
              onGoAway?.(message.goAway.timeLeft);
            }

            const flushUserDraft = () => {
              if (userDraftDirty) {
                userDraftDirty = false;
                onUserTranscript('', true);
              }
            };

            // 1. Handle local 0ms grounded medical library tool (always respond so BLOCKING calls never stall)
            const toolCalls = message.toolCall?.functionCalls;
            if (toolCalls?.length && sessionRef) {
              flushUserDraft();
              const targetSession = sessionRef;
              void (async () => {
                const responses = toolCalls.map((fc) => {
                  try {
                    const args = (fc.args || {}) as { query?: string };
                    const q = String(args.query || '');
                    const qNorm = foldVi(q);
                    const isCatalogQuery =
                      /(sach|cuon|quyen|tu sach|danh muc|ke ten|y thu|giao trinh)/.test(qNorm) &&
                      /(app|ung dung|co gi|nhung|cac|yhct|yhhd|y hoc|dong y|tay y)/.test(qNorm);

                    if (isCatalogQuery) {
                      const shelfBooks = CLASSIC_BIBLIOGRAPHY.filter((b) => b.inUserShelf).map(
                        (b) => `${b.title} (${b.author})`
                      );
                      onToolLookup?.(q, shelfBooks.length);
                      return {
                        id: fc.id,
                        name: fc.name,
                        response: {
                          totalMonographs: documents.length,
                          totalBibliography: CLASSIC_BIBLIOGRAPHY.length,
                          userShelfCount: shelfBooks.length,
                          userShelfBooks: shelfBooks,
                          classicHighlights: CLASSIC_BIBLIOGRAPHY.filter((b) => !b.inUserShelf)
                            .slice(0, 10)
                            .map((b) => `${b.title} (${b.author})`),
                        },
                      };
                    }

                    const matches = retrieveMedicalPassages(q, documents, focusArea, 5).map((m) => ({
                      title: m.title,
                      source: m.source,
                      category: m.category,
                      excerpt: m.excerpt.slice(0, 620),
                    }));
                    onToolLookup?.(q, matches.length);
                    return {
                      id: fc.id,
                      name: fc.name,
                      response: {
                        found: matches.length,
                        passages: matches,
                      },
                    };
                  } catch {
                    return {
                      id: fc.id,
                      name: fc.name,
                      response: { found: 0, passages: [] },
                    };
                  }
                });

                if (closed || !sessionRef) return;
                try {
                  targetSession.sendToolResponse({ functionResponses: responses });
                } catch {
                  // ignore
                }
              })();
            }

            // 2. Live streamed transcripts & 24kHz PCM neural male audio chunks
            const content = message.serverContent;
            if (content?.inputTranscription?.text) {
              releaseSuppression();
              userDraftDirty = true;
              onUserTranscript(content.inputTranscription.text, false);
            }
            if (content?.outputTranscription?.text && !suppressAiAudioUntilTurnEnd) {
              flushUserDraft();
              onAiTranscript(content.outputTranscription.text, false);
            }

            const parts = content?.modelTurn?.parts ?? [];
            for (const part of parts) {
              if (part.inlineData?.data) {
                if (suppressAiAudioUntilTurnEnd) continue;
                flushUserDraft();
                if (playbackCtx.state !== 'closed' && playbackCtx.state !== 'running') {
                  void playbackCtx.resume().catch(() => {});
                }
                clearSpeakingEndTimer();
                const rateMatch = (part.inlineData.mimeType || '').match(/rate=(\d+)/i);
                const pcmRate = rateMatch ? Number(rateMatch[1]) || 24000 : 24000;
                const buf = decodeBase64Pcm24(part.inlineData.data, playbackCtx, pcmRate);
                const src = playbackCtx.createBufferSource();
                src.buffer = buf;
                src.connect(speakerGain);
                const now = playbackCtx.currentTime;
                const startAt =
                  activeSources.size === 0
                    ? Math.max(now + 0.16, nextStartTime)
                    : nextStartTime < now + 0.01
                      ? now + 0.08
                      : nextStartTime;
                src.start(startAt);
                nextStartTime = startAt + buf.duration;
                activeSources.add(src);
                setAiSpeaking(true);

                src.onended = () => {
                  activeSources.delete(src);
                  if (activeSources.size === 0) {
                    clearSpeakingEndTimer();
                    speakingEndTimer = window.setTimeout(() => {
                      speakingEndTimer = null;
                      if (!closed && activeSources.size === 0) {
                        setAiSpeaking(false);
                      }
                    }, 420);
                  }
                };
              }
            }

            if (content?.interrupted) {
              stopQueuedAudio();
              releaseSuppression();
              onAiTranscript('', true);
              onInterrupted?.();
            }
            if (content?.turnComplete) {
              releaseSuppression();
              flushUserDraft();
              onAiTranscript('', true);
              onTurnComplete?.();
            }
          },
          onerror: (err: unknown) => {
            const rawErr =
              err instanceof Error
                ? err.message
                : String((err as { message?: unknown })?.message || err || '');
            const isQuotaErr = /429|resource_exhausted|quota|rate limit|giới hạn/i.test(rawErr);
            if (!opened) {
              rejectOpen?.(isQuotaErr ? new Error(QUOTA_EXHAUSTED_ERROR) : err);
              return;
            }
            onError?.(
              isQuotaErr
                ? QUOTA_EXHAUSTED_ERROR
                : 'Kết nối thoại trực tiếp bị gián đoạn.'
            );
            onStatus('error');
          },
          onclose: (ev?: unknown) => {
            const closeCode = (ev as { code?: number } | undefined)?.code;
            const closeReason = String((ev as { reason?: string } | undefined)?.reason || '');
            const isQuotaClose =
              closeCode === 1008 || /429|resource_exhausted|quota|rate limit/i.test(closeReason);
            if (!opened) {
              rejectOpen?.(
                new Error(isQuotaClose ? QUOTA_EXHAUSTED_ERROR : 'LIVE_CLOSED_BEFORE_OPEN')
              );
              return;
            }
            if (!closed) {
              closed = true;
              if (isQuotaClose) {
                onError?.(QUOTA_EXHAUSTED_ERROR);
              }
              releaseSuppression();
              stopQueuedAudio();
              cleanupMic();
              cleanupSpeaker();
              sessionRef = null;
              onStatus('closed');
            }
          },
        },
      });

      const sess = await Promise.race([
        sessPromise,
        openPromise.then(() => {
          throw new Error('LIVE_OPEN_FAILED');
        }),
      ]);
      if (openTimer) {
        window.clearTimeout(openTimer);
        openTimer = null;
      }

      if (!opened && !setupDone) {
        await Promise.race([
          openPromise.catch((e) => {
            throw e;
          }),
          new Promise<void>((resolve) => {
            const check = () => {
              if (opened || setupDone) resolve();
              else window.setTimeout(check, 40);
            };
            check();
          }),
        ]);
      }

      connectedSession = sess;
      sessionRef = sess;
      break;
    } catch (err) {
      if (openTimer) {
        window.clearTimeout(openTimer);
        openTimer = null;
      }
      lastConnectErr = err;
    }
  }

  if (!connectedSession) {
    cleanupMic();
    cleanupSpeaker();
    throw lastConnectErr instanceof Error
      ? lastConnectErr
      : new Error('Không thể kết nối Gemini Live trực tiếp.');
  }

  await startMicStreaming(connectedSession);
  if (initialGreetingPrompt) {
    try {
      connectedSession.sendRealtimeInput({ text: initialGreetingPrompt });
    } catch {
      // ignore
    }
  }

  return {
    sendText: (text: string) => {
      if (closed || !sessionRef) return;
      stopQueuedAudio();
      releaseSuppression();
      try {
        sessionRef.sendClientContent({
          turns: [{ role: 'user', parts: [{ text }] }],
          turnComplete: true,
        });
      } catch {
        try {
          sessionRef.sendRealtimeInput({ text });
        } catch {
          // ignore
        }
      }
    },
    setMuted: (nextMuted: boolean) => {
      muted = nextMuted;
      if (muted) onUserLevel(0);
    },
    setSpeakerMuted: (nextMuted: boolean) => {
      speakerMuted = nextMuted;
      speakerGain.gain.value = speakerMuted ? 0 : 1;
    },
    interruptPlayback: () => {
      interruptAndSuppress();
    },
    close: () => {
      closed = true;
      releaseSuppression();
      stopQueuedAudio();
      cleanupMic();
      cleanupSpeaker();
      try {
        sessionRef?.close();
      } catch {
        // ignore
      }
      sessionRef = null;
      onStatus('closed');
    },
  };
}
