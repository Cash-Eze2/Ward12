import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { classifyCareText } from "./care-ai.server";

export const understandCareText = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ text: z.string().trim().min(1).max(300) }).parse(d))
  .handler(async ({ data }) => classifyCareText(data.text));