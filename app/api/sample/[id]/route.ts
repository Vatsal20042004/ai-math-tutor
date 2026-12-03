import { NextResponse } from "next/server";
import { LINE_H, SVG_W, TOP, sampleById, svgHeight } from "@/lib/demo/samples";
import { pretty } from "@/lib/math/pretty";

/** Renders a believable handwritten-notebook image for a sample (so the demo works with zero uploads). */
export async function GET(_: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const s = sampleById(id.replace(/\.svg$/, ""));
  if (!s) return new NextResponse("not found", { status: 404 });
  const H = svgHeight(s.lines.length);
  let seed = 7 + s.id.length;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const hand = (text: string, x: number, y: number, size: number, color: string) => {
    let cx = x;
    const parts: string[] = [];
    for (const ch of text) {
      const dy = (rnd() - 0.5) * 6;
      const rot = (rnd() - 0.5) * 7;
      parts.push(`<text x="${cx.toFixed(1)}" y="${(y + dy).toFixed(1)}" transform="rotate(${rot.toFixed(1)} ${cx.toFixed(1)} ${y})" font-size="${size}" fill="${color}">${esc(ch)}</text>`);
      cx += size * (ch === " " ? 0.34 : 0.56) + (rnd() - 0.5) * 2;
    }
    return parts.join("");
  };
  let lines = "";
  for (let y = 60; y < H; y += LINE_H / 2) lines += `<line x1="0" x2="${SVG_W}" y1="${y}" y2="${y}" stroke="#bcd4ee" stroke-width="1.5"/>`;
  let body = hand(s.problemText.replace(/\s{2,}/g, " "), 90, 120, 34, "#1b2a6b");
  s.lines.forEach((l, i) => {
    const y = TOP + i * LINE_H + 20;
    body += `<text x="38" y="${y}" font-size="26" fill="#9aa5b5" font-family="sans-serif">${i + 1}</text>`;
    body += hand(pretty(l).replace(/ or /g, "   or   "), 90, y, 54, "#222a8f");
  });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SVG_W} ${H}" width="${SVG_W}" height="${H}">
<rect width="100%" height="100%" fill="#fffef7"/>${lines}
<line x1="72" x2="72" y1="0" y2="${H}" stroke="#e58a8a" stroke-width="2.5"/>
<g font-family="'Segoe Script','Bradley Hand','Ink Free','Comic Sans MS','Noteworthy',cursive">${body}</g></svg>`;
  return new NextResponse(svg, { headers: { "content-type": "image/svg+xml", "cache-control": "public, max-age=0, must-revalidate" } });
}
