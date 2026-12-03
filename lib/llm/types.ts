import { z } from "zod";

export const RawTranscription = z.object({
  problemText: z.string().default(""),
  problemEquation: z.string().optional(),
  taskType: z.enum(["solve", "prove", "simplify"]).default("solve"),
  steps: z
    .array(
      z.object({
        text: z.string().min(1),
        bbox: z.object({ x: z.number(), y: z.number(), w: z.number(), h: z.number() }).optional(),
      }),
    )
    .min(1)
    .max(25),
});
export type RawTranscription = z.infer<typeof RawTranscription>;

export interface ImageInput {
  mime: string;
  base64: string;
}

/** Any vision model that can transcribe a notebook photo. Add a provider = implement this one method. */
export interface VisionProvider {
  name: string;
  transcribe(img: ImageInput): Promise<RawTranscription>;
}

export const TRANSCRIBE_PROMPT = `You are a careful OCR engine for a Class 10 maths notebook photo.
TRANSCRIBE ONLY. Do NOT solve, correct, improve or comment on the student's work. If the student wrote something wrong, copy it exactly as written.

Return ONLY JSON:
{
 "problemText": "the printed/written question in plain text",
 "problemEquation": "the question as a machine-readable equation/expression if there is one (else omit)",
 "taskType": "solve" | "prove" | "simplify",
 "steps": [ { "text": "...", "bbox": {"x":0-1,"y":0-1,"w":0-1,"h":0-1} } ]
}
Rules:
- "steps" are the STUDENT'S working lines, top to bottom, one entry per written line (not the question).
- Write math in plain ASCII, mathjs style: x^2, 2x, (x - 2)(x - 3), sqrt(x), sin(x)^2, a/b. Use "x = 2 or x = 3" for multiple roots; for a pair of equations on one line use ";" between them.
- Use "=" only once per equation. For proofs, write each line as an expression (no "=").
- bbox is the line's bounding box as FRACTIONS of the image width/height (origin top-left).
- If a symbol is unclear, give your best reading; never invent lines that are not there.`;

export function extractJson(text: string): unknown {
  const a = text.indexOf("{");
  const b = text.lastIndexOf("}");
  if (a < 0 || b <= a) throw new Error("model returned no JSON");
  return JSON.parse(text.slice(a, b + 1));
}
