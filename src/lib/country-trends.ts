import type { PandemicPhase, Phase } from "../types/data";

export const phaseColors: Record<PandemicPhase, string> = {
  "Pre-Pandemic": "var(--phase-pre)",
  "Acute Pandemic": "var(--phase-acute)",
  Recovery: "var(--phase-recovery)",
  "Post-Pandemic": "var(--phase-post)",
};

// Numeric quarters allow phase bands to meet at quarter boundaries, not data points.
export function quarterPosition(label: string): number {
  const match = /^(\d{4}) Q([1-4])$/.exec(label);
  if (!match) throw new Error(`Invalid quarter: ${label}`);
  return Number(match[1]) * 4 + Number(match[2]) - 1;
}

export function phaseBands(phases: readonly Phase[]) {
  return phases.map((phase) => ({
    ...phase,
    x1: quarterPosition(phase.start) - 0.5,
    x2: quarterPosition(phase.end) + 0.5,
  }));
}
