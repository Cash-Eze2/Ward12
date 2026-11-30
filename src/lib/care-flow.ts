import { CONFIG, ROUTES, mapTextToCondition, type CareRoute } from "./routingEngine.js";

export const AI_TIMEOUT_MS = 8000;

export interface Understanding {
  conditionId: string | null;
  aiSuggestedRoute: CareRoute | null;
}

/** Validate an AI reply: unknown ids/routes are dropped; unsure means no condition. */
export function validateAiReply(raw: {
  conditionId: unknown;
  unsure: unknown;
  aiSuggestedRoute: unknown;
}): Understanding {
  const id = typeof raw.conditionId === "string" && raw.conditionId in CONFIG.conditions ? raw.conditionId : null;
  const route = ROUTES.includes(raw.aiSuggestedRoute as CareRoute) ? (raw.aiSuggestedRoute as CareRoute) : null;
  return { conditionId: raw.unsure === true ? null : id, aiSuggestedRoute: route };
}

/** Ask the AI; on failure or after the timeout, fall back to the coded keyword mapper. */
export async function understandText(
  text: string,
  callAi: (text: string) => Promise<{ ok: boolean; conditionId: unknown; unsure: unknown; aiSuggestedRoute: unknown }>,
  timeoutMs = AI_TIMEOUT_MS,
): Promise<Understanding> {
  const fallback: Understanding = { conditionId: mapTextToCondition(text), aiSuggestedRoute: null };
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const timeout = new Promise<null>((resolve) => {
      timer = setTimeout(() => resolve(null), timeoutMs);
    });
    const reply = await Promise.race([callAi(text), timeout]);
    if (!reply || !reply.ok) return fallback;
    return validateAiReply(reply);
  } catch {
    return fallback;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/** After question 2: any danger sign, or fever, ends the questions. */
export function stopsAfterDangerSigns(answers: { fever?: boolean; dangerSigns?: string[] }): boolean {
  return (answers.dangerSigns?.length ?? 0) > 0 || answers.fever === true;
}

/** Which directory service to look for, given the route and decide() output. */
export function directoryService(route: CareRoute, conditionId: string | null, reasons: string[]): string | undefined {
  if (reasons.includes("FEVER")) return "fever testing";
  if (route === "pharmacy" && conditionId === "mild_diarrhoea") return "oral rehydration";
  return undefined;
}