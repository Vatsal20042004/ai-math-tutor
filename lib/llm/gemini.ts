import { extractJson, RawTranscription, TRANSCRIBE_PROMPT, type ImageInput, type VisionProvider } from "./types";

/** Google Gemini via REST (free tier friendly). Key is read from the environment on the server only. */
export function geminiProvider(): VisionProvider {
  const key = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  if (!key) throw new Error("GEMINI_API_KEY is not set");
  return {
    name: `gemini:${model}`,
    async transcribe(img: ImageInput) {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: TRANSCRIBE_PROMPT }, { inline_data: { mime_type: img.mime, data: img.base64 } }] }],
          generationConfig: { temperature: 0, responseMimeType: "application/json", maxOutputTokens: 2048 },
        }),
      });
      if (!res.ok) throw new Error(`gemini ${res.status}`);
      const j = (await res.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
      const text = j.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
      return RawTranscription.parse(extractJson(text));
    },
  };
}
