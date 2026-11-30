import { generateResponse, GatewayError } from "@lovable.dev/ai-gateway";

import { CONFIG, ROUTES } from "./routingEngine.js";

// System prompt and output contract from AI_LAYER.md. The AI handles language only.
const SYSTEM_PROMPT = `You are a language assistant inside a health signposting prototype. Read the user's message and return JSON matching the contract. Pick a conditionId only if the message clearly matches one of the listed conditions. If the message mentions fever, pregnancy, a young child, chest pain, trouble breathing, bleeding, fainting, confusion, a severe reaction, or is unclear, set unsure to true and suggest a cautious aiSuggestedRoute. Never give medical advice, never name medicines, never diagnose. Return JSON only.

Output contract (JSON only, no other text):
{ "conditionId": "${Object.keys(CONFIG.conditions).join(" | ")} | null",
  "unsure": true | false,
  "aiSuggestedRoute": "${ROUTES.join(" | ")} | null" }

If unsure or the text mentions several problems, return conditionId: null.`;

export interface CareAiResult {
  ok: boolean;
  conditionId: string | null;
  unsure: boolean;
  aiSuggestedRoute: string | null;
}

const FAILED: CareAiResult = { ok: false, conditionId: null, unsure: true, aiSuggestedRoute: null };

// Privacy: never log the user's text or the model output here.
export async function classifyCareText(text: string): Promise<CareAiResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7500);
  try {
    const res = await generateResponse(
      {
        model: "openai/gpt-6-astra",
        instructions: SYSTEM_PROMPT,
        input: text,
        text: {
          format: {
            type: "json_schema",
            name: "care_condition",
            strict: true,
            schema: {
              type: "object",
              additionalProperties: false,
              required: ["conditionId", "unsure", "aiSuggestedRoute"],
              properties: {
                conditionId: { type: ["string", "null"], enum: [...Object.keys(CONFIG.conditions), null] },
                unsure: { type: "boolean" },
                aiSuggestedRoute: { type: ["string", "null"], enum: [...ROUTES, null] },
              },
            },
          },
        },
      },
      { signal: controller.signal, maxRetries: 0 },
    );
    let raw = "";
    for (const item of res.output ?? []) {
      if (item.type !== "message") continue;
      for (const part of item.content) if (part.type === "output_text") raw += part.text;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return FAILED;
    const o = parsed as Record<string, unknown>;
    const str = (v: unknown) => (typeof v === "string" ? v : null);
    // The app validates these values again against CONFIG and ROUTES.
    return { ok: true, conditionId: str(o["conditionId"]), unsure: o["unsure"] !== false, aiSuggestedRoute: str(o["aiSuggestedRoute"]) };
  } catch (e) {
    console.error("care-ai: classification failed", e instanceof GatewayError ? e.code : "other");
    return FAILED;
  } finally {
    clearTimeout(timer);
  }
}