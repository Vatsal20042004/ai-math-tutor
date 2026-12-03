/**
 * Built-in sample notebooks. They power the offline `demo` provider (no API key needed) and the
 * two scripted demo students. Student lines contain realistic Class 10 mistakes.
 */
import type { BBox, TaskType } from "../types";

export interface Twin {
  id: string;
  title: string;
  problemText: string;
  problemEquation: string;
}

export interface Sample {
  id: string;
  title: string;
  blurb: string;
  problemText: string;
  problemEquation: string;
  taskType: TaskType;
  lines: string[];
  twin: Twin;
}

export const SAMPLES: Sample[] = [
  {
    id: "quadratic",
    title: "Quadratic by factorisation",
    blurb: "Solve x² − 5x + 6 = 0",
    problemText: "Q1. Factorise and solve: x² − 5x + 6 = 0",
    problemEquation: "x^2 - 5x + 6 = 0",
    taskType: "solve",
    lines: ["x^2 - 5x + 6 = 0", "(x - 2)(x - 3) = 0", "x = 2 or x = -3"],
    twin: { id: "quadratic-twin", title: "Harder twin", problemText: "Solve by factorisation:  2x² − 7x + 3 = 0", problemEquation: "2x^2 - 7x + 3 = 0" },
  },
  {
    id: "brackets",
    title: "Linear equation with a bracket",
    blurb: "Solve 2(x + 3) = 14",
    problemText: "Q2. Solve for x:  2(x + 3) = 14",
    problemEquation: "2(x + 3) = 14",
    taskType: "solve",
    lines: ["2(x + 3) = 14", "2x + 3 = 14", "2x = 11", "x = 5.5"],
    twin: { id: "brackets-twin", title: "Same type again", problemText: "Solve for x:  3(x − 2) = 4x − 11", problemEquation: "3(x - 2) = 4x - 11" },
  },
  {
    id: "system",
    title: "Pair of linear equations",
    blurb: "2x + y = 7 and x − y = 2",
    problemText: "Q3. Solve:  2x + y = 7  and  x − y = 2",
    problemEquation: "2x + y = 7; x - y = 2",
    taskType: "solve",
    lines: ["2x + y = 7; x - y = 2", "3x = 5", "x = 5/3"],
    twin: { id: "system-twin", title: "Harder twin", problemText: "Solve:  3x + 2y = 12  and  x − y = 1", problemEquation: "3x + 2y = 12; x - y = 1" },
  },
];

export const sampleById = (id: string) => SAMPLES.find((s) => s.id === id);
export const twinOf = (sourceId?: string): Twin | undefined => SAMPLES.find((s) => s.id === sourceId)?.twin;

/** Layout shared by the SVG renderer and the transcription bboxes, so the overlay lands on the right line. */
export const SVG_W = 1000;
export const LINE_H = 118;
export const TOP = 230;
export function svgHeight(nLines: number): number {
  return TOP + nLines * LINE_H + 70;
}
export function lineBBox(i: number, nLines: number, textLen: number): BBox {
  const H = svgHeight(nLines);
  const w = Math.min(0.88, 0.1 + textLen * 0.034);
  return { x: 0.075, y: (TOP + i * LINE_H - 62) / H, w, h: 92 / H };
}
