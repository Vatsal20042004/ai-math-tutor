import { extractJson, RawTranscription, TRANSCRIBE_PROMPT, type ImageInput, type VisionProvider } from "./types";

/** Optional paid provider via the Messages API; set ANTHROPIC_MODEL to a vision-capable model id. */
export function anthropicProvider(): VisionProvider {
  const key = process.env.ANTHROPIC_API_KEY;
  const model = process.env.ANTHROPIC_MODEL;
  if (!model) throw new Error("ANTHROPIC_MODEL is not set");
  if (!key) throw new Error("ANTHROPIC_API_KEY is not set");
  return {
    name: `anthropic:${model}`,
    async transcribe(img: ImageInput) {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
        body: JSON.stringify({
          model,
          max_tokens: 2048,
          temperature: 0,
          messages: [
            {
              role: "user",
              content: [
                { type: "image", source: { type: "base64", media_type: img.mime, data: img.base64 } },
                { type: "text", text: TRANSCRIBE_PROMPT },
              ],
            },
          ],
        }),
      });
      if (!res.ok) throw new Error(`anthropic ${res.status}`);
      const j = (await res.json()) as { content?: { type: string; text?: string }[] };
      const text = j.content?.filter((c) => c.type === "text").map((c) => c.text).join("") ?? "";
      return RawTranscription.parse(extractJson(text));
    },
  };
}
