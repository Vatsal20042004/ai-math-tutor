import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { act } from "@/lib/tutor/session";
import type { Session } from "@/lib/types";

export const runtime = "nodejs";
const Lang = z.enum(["en", "hi", "kn"]);
const Action = z.discriminatedUnion("type", [
  z.object({ type: z.literal("fix"), text: z.string().max(200), elapsedMs: z.number().optional() }),
  z.object({ type: z.literal("stuck") }),
  z.object({ type: z.literal("mini"), answer: z.string().max(80) }),
  z.object({ type: z.literal("teachback"), text: z.string().max(600) }),
  z.object({ type: z.literal("lang"), lang: Lang }),
  z.object({ type: z.literal("edit_step"), index: z.number().int().min(0).max(30), text: z.string().max(200) }),
]);
const Body = z.object({ session: z.looseObject({ steps: z.array(z.any()), transcription: z.any(), learner: z.any(), verification: z.any(), thread: z.array(z.any()) }), action: Action });

export async function POST(req: NextRequest) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  try {
    return NextResponse.json({ session: act(parsed.data.session as unknown as Session, parsed.data.action) });
  } catch {
    return NextResponse.json({ error: "invalid_session" }, { status: 400 });
  }
}
