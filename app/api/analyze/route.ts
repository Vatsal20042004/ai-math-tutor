import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { transcribePhoto } from "@/lib/llm";
import { allow } from "@/lib/rateLimit";
import { sampleTranscription } from "@/lib/demo/fixtures";
import { startSession } from "@/lib/tutor/session";
import type { Transcription } from "@/lib/types";

export const runtime = "nodejs";
const Lang = z.enum(["en", "hi", "kn"]);
const Body = z.discriminatedUnion("mode", [
  z.object({ mode: z.literal("sample"), sampleId: z.string(), lang: Lang }),
  z.object({ mode: z.literal("photo"), image: z.string().max(6_000_000), lang: Lang }),
  z.object({
    mode: z.literal("typed"),
    problemText: z.string().max(400).default(""),
    problemEquation: z.string().max(200).optional(),
    taskType: z.enum(["solve", "prove", "simplify"]).default("solve"),
    lines: z.array(z.string().max(200)).min(1).max(25),
    lang: Lang,
    sourceId: z.string().max(60).optional(),
  }),
]);

export async function POST(req: NextRequest) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  const b = parsed.data;
  try {
    let t: Transcription;
    if (b.mode === "sample") {
      const s = sampleTranscription(b.sampleId);
      if (!s) return NextResponse.json({ error: "unknown_sample" }, { status: 404 });
      t = s;
    } else if (b.mode === "typed") {
      t = {
        problemText: b.problemText,
        problemEquation: b.problemEquation,
        taskType: b.taskType,
        provider: "typed",
        sourceId: b.sourceId,
        steps: b.lines.filter((l) => l.trim()).map((text, i) => ({ id: `l${i + 1}`, text })),
      };
    } else {
      const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
      if (!allow(ip)) return NextResponse.json({ error: "rate_limited" }, { status: 429 });
      const m = /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(b.image);
      if (!m) return NextResponse.json({ error: "bad_image" }, { status: 400 });
      t = await transcribePhoto({ mime: m[1], base64: m[2] });
    }
    return NextResponse.json({ session: startSession(t, b.lang) });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "";
    if (msg === "no_provider") return NextResponse.json({ error: "no_provider" }, { status: 501 });
    return NextResponse.json({ error: "model_failed" }, { status: 502 });
  }
}
