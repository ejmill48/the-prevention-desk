/**
 * CLIENT-ONLY transcription seam (AI Oral Board, Phase B; design
 * §6.2, ruling R-h / E-T1).
 *
 * THE DATA FLOW IS THE DESIGN: by default, transcription happens
 * ON THE MEMBER'S DEVICE (A-2 on-device Whisper) — no audio leaves
 * the device to become a transcript. What uploads at submit is the
 * audio (to the member's own shelf) plus the member-corrected
 * transcript text. The cloud alternative (A-3) is a member-chosen,
 * labeled opt-in at the record screen; it is NOT wired in this
 * build (no vendor account exists — creating one is a seat act),
 * so the record screen offers the on-device path and the honest
 * decline, and nothing else pretends to exist.
 *
 * THE RIG SEAM (named, like every PD_DEV seam): a test double may
 * register itself as `window.__pdTranscriberFixture` before the
 * surface loads; the drive uses it to exercise the flow with
 * deterministic transcript content (the coaching proofs need
 * controlled words). A double can only be registered by code
 * already running in the page — a drive, never a member's normal
 * session. The Whisper engine itself is separately probed by the
 * battery and reported as it falls.
 */

export interface Transcriber {
  /** "on-device-whisper" | a fixture's own id. Saved with the
   *  recording as transcript_source "on_device" either way — the
   *  source vocabulary is the design's, and a fixture is a test
   *  double for this engine, reported as such in the build record. */
  id: string;
  transcribe(blob: Blob, onStatus: (status: string) => void): Promise<string>;
}

declare global {
  interface Window {
    __pdTranscriberFixture?: Transcriber;
  }
}

const WHISPER_MODULE_URL = "https://esm.sh/@huggingface/transformers@3.7.2";
const WHISPER_MODEL = "Xenova/whisper-tiny.en";

interface WhisperPipeline {
  (audio: Float32Array, opts: Record<string, unknown>): Promise<{ text?: string } | { text?: string }[]>;
}

let whisperPromise: Promise<WhisperPipeline> | null = null;

async function loadWhisper(onStatus: (status: string) => void): Promise<WhisperPipeline> {
  if (!whisperPromise) {
    whisperPromise = (async () => {
      onStatus("Loading the on-device transcription model — the first use downloads it once, then it stays on this device.");
      const mod = (await import(/* webpackIgnore: true */ WHISPER_MODULE_URL)) as {
        pipeline: (task: string, model: string, opts: Record<string, unknown>) => Promise<WhisperPipeline>;
        env: { allowLocalModels: boolean };
      };
      mod.env.allowLocalModels = false;
      const pipe = await mod.pipeline("automatic-speech-recognition", WHISPER_MODEL, {
        dtype: "q8",
        device: "wasm",
      });
      return pipe;
    })();
    // A failed load must not poison the session: clear the memo so
    // a retry can succeed (the surface offers retry or decline).
    whisperPromise.catch(() => {
      whisperPromise = null;
    });
  }
  return whisperPromise;
}

async function decodeTo16kMono(blob: Blob): Promise<Float32Array> {
  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) throw new Error("This browser can't decode audio for transcription.");
  const ctx = new Ctor({ sampleRate: 16000 });
  try {
    const buf = await blob.arrayBuffer();
    const decoded = await ctx.decodeAudioData(buf);
    return decoded.getChannelData(0);
  } finally {
    await ctx.close().catch(() => {});
  }
}

const whisperTranscriber: Transcriber = {
  id: "on-device-whisper",
  async transcribe(blob, onStatus) {
    const pipe = await loadWhisper(onStatus);
    onStatus("Transcribing on your device — your audio isn't sent anywhere for this.");
    const audio = await decodeTo16kMono(blob);
    const out = await pipe(audio, { chunk_length_s: 30, stride_length_s: 5 });
    const text = Array.isArray(out) ? out.map((o) => o.text ?? "").join(" ") : (out.text ?? "");
    return text.trim();
  },
};

/** Fixture first (a drive's registered double), else the real
 *  on-device engine. */
export function resolveTranscriber(): Transcriber {
  if (typeof window !== "undefined" && window.__pdTranscriberFixture) {
    return window.__pdTranscriberFixture;
  }
  return whisperTranscriber;
}
