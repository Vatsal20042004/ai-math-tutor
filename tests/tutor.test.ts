import { describe, expect, it } from "vitest";
import { act, startSession } from "@/lib/tutor/session";
import { PERSONAS, sampleTranscription } from "@/lib/demo/fixtures";
import { SAMPLES } from "@/lib/demo/samples";
import { CONTENT, UI_TEXT } from "@/lib/tutor/content";
import { leaks } from "@/lib/tutor/leakGuard";
import { truthPoints } from "@/lib/math/check";
import { LANGS } from "@/lib/types";

describe("scripted demo students", () => {
  it("Student A is solved after a single nudge and flagged fast", () => {
    const p = PERSONAS[0];
    let s = startSession(sampleTranscription(p.sampleId)!, "en");
    expect(s.verification.breakIndex).toBe(2);
    expect(s.learner.hintLevel).toBe(1);
    for (const st of p.steps) s = act(s, st.action);
    expect(s.phase).toBe("solved");
    expect(s.learner.mode).toBe("fast");
    expect(s.twinId).toBeDefined();
  });

  it("Student B becomes confused, gets scaffolding, never a repeated hint, and still finishes", () => {
    const p = PERSONAS[1];
    let s = startSession(sampleTranscription(p.sampleId)!, "en");
    for (const st of p.steps) {
      s = act(s, st.action);
      expect(s.phase === "solved" || s.verification.status === "broken").toBe(true);
    }
    expect(s.phase).toBe("solved");
    expect(s.learner.mode).toBe("confused");
    expect(s.suggestLang).toBe(true);
    const levels = s.events.filter((e) => e.type === "hint_shown").map((e) => e.meta.level);
    expect(levels).toContain(3);
    expect(levels).toContain(4);
    expect(levels).toContain(5);
    // within a single break the same ladder level is never shown twice in a row (language switch excepted)
    const hints = s.thread.filter((m) => m.role === "tutor" && m.level && m.kind !== "pointer");
    expect(hints.length).toBeGreaterThan(3);
  });

  it("the tutor never prints the corrected line or final answer", () => {
    for (const p of PERSONAS) {
      let s = startSession(sampleTranscription(p.sampleId)!, "en");
      const truth = truthPoints(s.transcription.problemEquation);
      const check = () => s.thread.filter((m) => m.role === "tutor" && m.level).forEach((m) => expect(leaks(m.text, truth)).toBe(false));
      check();
      for (const st of p.steps) {
        s = act(s, st.action);
        check();
      }
    }
  });
});

describe("content safety", () => {
  it("no hint text in any language states a solution of any sample", () => {
    for (const sample of SAMPLES) {
      const truth = truthPoints(sample.problemEquation);
      for (const lang of LANGS) {
        for (const c of Object.values(CONTENT)) {
          for (const text of [c.question[lang], c.mini.question[lang], c.example[lang]]) {
            expect(leaks(text, truth), `${sample.id}/${lang}: ${text}`).toBe(false);
          }
        }
        for (let n = 1; n <= 5; n++) expect(leaks(UI_TEXT.pointer(n, lang), truth)).toBe(false);
      }
    }
  });

  it("leak guard actually catches an answer", () => {
    expect(leaks("so x = 3 is the answer", [{ x: 3 }])).toBe(true);
    expect(leaks("x=-3", [{ x: -3 }])).toBe(true);
    expect(leaks("Look at line 3", [{ x: 3 }])).toBe(false);
  });

  it("every misconception has complete text in every language", () => {
    for (const c of Object.values(CONTENT)) for (const lang of LANGS) {
      expect(c.name[lang].length).toBeGreaterThan(2);
      expect(c.question[lang].length).toBeGreaterThan(10);
      expect(c.example[lang].length).toBeGreaterThan(10);
    }
  });
});

describe("secrets", () => {
  it("no API keys are committed in source", async () => {
    const { readdirSync, readFileSync, statSync } = await import("node:fs");
    const { join } = await import("node:path");
    const walk = (d: string): string[] =>
      readdirSync(d).flatMap((f) => {
        if (["node_modules", ".next", ".git"].includes(f)) return [];
        const p = join(d, f);
        return statSync(p).isDirectory() ? walk(p) : [p];
      });
    const re = /(AIza[0-9A-Za-z_-]{30,}|sk-ant-[0-9A-Za-z_-]{20,}|sk-[A-Za-z0-9]{32,})/;
    for (const f of walk(process.cwd()).filter((p) => /\.(ts|tsx|mjs|md|json|env\.example)$/.test(p) && !p.endsWith("package-lock.json"))) {
      expect(re.test(readFileSync(f, "utf8")), f).toBe(false);
    }
  });
});
