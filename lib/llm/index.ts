import { createHash } from "node:crypto";
import type { BBox, Transcription } from "../types";
import { anthropicProvider } from "./anthropic";
import { geminiProvider } from "./gemini";
import type { ImageInput, RawTranscription, VisionProvider } from "./types";

export type ProviderName = "demo" | "gemini" | "anthropic";

export function activeProviderName(): ProviderName {
  const p = (process.env.LLM_PROVIDER || "demo").toLowerCase();
  return p === "gemini" || p === "anthropic" ? p : "demo";
}

/** Safe to expose to the browser: tells the UI which mode it is in, never a key. */
export function providerStatus() {
  const name = activeProviderName();
  const ready = name === "demo" ? false : name === "gemini" ? !!process.env.GEMINI_API_KEY : !!process.env.ANTHROPIC_API_KEY;
  return { provider: name, canReadPhotos: ready };
}

export function getVisionProvider(): VisionProvider | null {
  const name = activeProviderName();
  try {
    if (name === "gemini") return geminiProvider();
    if (name === "anthropic") return anthropicProvider();
  } catch {
    return null;
  }
  return null;
}

const cache = new Map<string, RawTranscription>();
const clamp = (n: number) => Math.min(1, Math.max(0, Number.isFinite(n) ? n : 0));
const fixBox = (b?: BBox): BBox | undefined => (b ? { x: clamp(b.x), y: clamp(b.y), w: clamp(b.w), h: clamp(b.h) } : undefined);

export async function transcribePhoto(img: ImageInput): Promise<Transcription> {
  const provider = getVisionProvider();
  if (!provider) throw new Error("no_provider");
  const key = createHash("sha256").update(img.base64).digest("hex");
  let raw = cache.get(key);
  if (!raw) {
    try {
      raw = await provider.transcribe(img);
    } catch {
      raw = await provider.transcribe(img); // one retry: models occasionally return malformed JSON
    }
    if (cache.size > 50) cache.clear();
    cache.set(key, raw);
  }
  return {
    problemText: raw.problemText,
    problemEquation: raw.problemEquation,
    taskType: raw.taskType,
    provider: provider.name,
    sourceId: `photo-${key.slice(0, 8)}`,
    steps: raw.steps.map((s, i) => ({ id: `l${i + 1}`, text: s.text, bbox: fixBox(s.bbox) })),
  };
}
