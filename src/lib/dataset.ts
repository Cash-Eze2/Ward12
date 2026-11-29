import raw from "../data/data.json";
import type { Dataset } from "../types/data";

// Widened JSON literals (string vs union) need one cast at this single boundary.
export const dataset = raw as unknown as Dataset;
