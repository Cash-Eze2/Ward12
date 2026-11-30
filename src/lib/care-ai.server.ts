import { GoogleGenAI, Type } from "@google/genai";

import { CONFIG, ROUTES } from "./routingEngine.js";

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
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("care-ai: GEMINI_API_KEY is not set, falling back to deterministic engine");
    return FAILED;
  }

  const ai = new GoogleGenAI({ apiKey });
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: text,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["conditionId", "unsure", "aiSuggestedRoute"],
          properties: {
            conditionId: {
              type: Type.STRING,
              nullable: true,
              enum: Object.keys(CONFIG.conditions),
            },
            unsure: { type: Type.BOOLEAN },
            aiSuggestedRoute: {
              type: Type.STRING,
              nullable: true,
              enum: [...ROUTES],
            },
          },
        },
        abortSignal: controller.signal,
      },
    });

    const raw = res.text ?? "";
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return FAILED;

    const o = parsed as Record<string, unknown>;
    const str = (v: unknown) => (typeof v === "string" ? v : null);

    // The app validates these values again against CONFIG and ROUTES.
    return {
      ok: true,
      conditionId: str(o["conditionId"]),
      unsure: o["unsure"] !== false,
      aiSuggestedRoute: str(o["aiSuggestedRoute"]),
    };
  } catch (e) {
    console.error("care-ai: classification failed", e instanceof Error ? e.name : "other");
    return FAILED;
  } finally {
    clearTimeout(timer);
  }
}