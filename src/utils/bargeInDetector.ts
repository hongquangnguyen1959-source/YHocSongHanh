// Lightweight Web Audio Voice Activity Detector (VAD) for natural barge-in
// while Thầy Minh Y is speaking in local offline voice fallback mode.
// Uses WebRTC acoustic echo cancellation (AEC), noise suppression, and a
// speech-band filter (250–3200 Hz) so normal human speech interrupts playback
// cleanly while ignoring room noise and speaker echo.
// Ported from PhatphapKhaitam/src/utils/bargeInDetector.ts.

export interface BargeInController {
  stop: () => void;
}

export interface BargeInOptions {
  /** Called once when sustained human speech is detected (barge-in trigger). */
  onSpeechDetected: () => void;
  /** Optional normalized input level (0..1) for subtle live UI feedback. */
  onLevel?: (level: number) => void;
  /** Initial ms after playback starts to ignore transients and let AEC settle. */
  graceMs?: number;
  /** Required continuous speech duration (ms) above threshold to trigger barge-in. */
  sustainMs?: number;
}

export function isMicrophoneSupported(): boolean {
  return (
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices) &&
    typeof navigator.mediaDevices.getUserMedia === 'function'
  );
}

export function startBargeInDetector(options: BargeInOptions): BargeInController {
  const graceMs = options.graceMs ?? 450;
  const sustainMs = options.sustainMs ?? 220;

  let stopped = false;
  let triggered = false;
  let rafId: number | null = null;
  let stream: MediaStream | null = null;
  let ctx: AudioContext | null = null;
  let sourceNode: MediaStreamAudioSourceNode | null = null;
  let highpass: BiquadFilterNode | null = null;
  let lowpass: BiquadFilterNode | null = null;
  let analyser: AnalyserNode | null = null;

  const cleanup = () => {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    try {
      sourceNode?.disconnect();
      highpass?.disconnect();
      lowpass?.disconnect();
      analyser?.disconnect();
    } catch {
      // Ignore disconnect errors
    }
    sourceNode = null;
    highpass = null;
    lowpass = null;
    analyser = null;

    if (stream) {
      stream.getTracks().forEach((t) => {
        try {
          t.stop();
        } catch {
          // Ignore
        }
      });
      stream = null;
    }

    if (ctx) {
      try {
        ctx.close().catch(() => {});
      } catch {
        // Ignore
      }
      ctx = null;
    }
  };

  const stop = () => {
    if (stopped) return;
    stopped = true;
    cleanup();
  };

  if (!isMicrophoneSupported()) {
    return { stop };
  }

  void (async () => {
    try {
      const micStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      if (stopped) {
        micStream.getTracks().forEach((t) => t.stop());
        return;
      }

      stream = micStream;

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ctx = new AudioCtx();
      if (ctx.state === 'suspended') {
        await ctx.resume().catch(() => {});
      }

      if (stopped) {
        cleanup();
        return;
      }

      sourceNode = ctx.createMediaStreamSource(stream);

      // Focus strictly on human vocal band (250 Hz – 3200 Hz)
      highpass = ctx.createBiquadFilter();
      highpass.type = 'highpass';
      highpass.frequency.setValueAtTime(250, ctx.currentTime);

      lowpass = ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.setValueAtTime(3200, ctx.currentTime);

      analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.2;

      sourceNode.connect(highpass);
      highpass.connect(lowpass);
      lowpass.connect(analyser);

      const timeData = new Float32Array(analyser.fftSize);
      const startedAt = performance.now();
      let noiseFloor = 0.008;
      let speechStartAt: number | null = null;

      const tick = () => {
        if (stopped || triggered || !analyser) return;

        analyser.getFloatTimeDomainData(timeData);
        let sumSq = 0;
        for (let i = 0; i < timeData.length; i++) {
          sumSq += timeData[i] * timeData[i];
        }
        const rms = Math.sqrt(sumSq / timeData.length);
        const now = performance.now();
        const elapsed = now - startedAt;

        options.onLevel?.(Math.min(1, rms / 0.14));

        if (elapsed < graceMs) {
          noiseFloor = noiseFloor * 0.85 + rms * 0.15;
          rafId = requestAnimationFrame(tick);
          return;
        }

        const threshold = Math.min(0.18, Math.max(0.036, noiseFloor * 3.6));

        if (rms > threshold) {
          if (speechStartAt === null) {
            speechStartAt = now;
          } else if (now - speechStartAt >= sustainMs) {
            triggered = true;
            stopped = true;
            cleanup();
            options.onSpeechDetected();
            return;
          }
        } else {
          speechStartAt = null;
          if (rms < threshold * 0.75) {
            noiseFloor = noiseFloor * 0.96 + rms * 0.04;
          }
        }

        rafId = requestAnimationFrame(tick);
      };

      rafId = requestAnimationFrame(tick);
    } catch {
      cleanup();
    }
  })();

  return { stop };
}
