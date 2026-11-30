// Type declarations for routingEngine.js (the .js file itself is kept byte-for-byte as supplied).
export type CareRoute = "self_care" | "pharmacy" | "clinic" | "emergency";
export interface CareCondition {
  label: string;
  durationLimitDays: number;
  selfCareOk: boolean;
  advice: string;
}
export declare const ROUTES: CareRoute[];
export declare const CONFIG: {
  childMaxAge: number;
  olderAdultAge: number;
  selfCareMaxDays: number;
  dangerSigns: Record<string, string>;
  existingConditions: string[];
  conditions: Record<string, CareCondition>;
};
export declare const MESSAGES: Record<string, string> & {
  disclaimer: string;
  emergencyBanner: string;
};
export interface DecideInput {
  conditionId?: string | null;
  freeText?: string;
  aiSuggestedRoute?: string | null;
  fever?: boolean;
  dangerSigns?: string[];
  ageYears?: number | null;
  pregnantOrBreastfeeding?: boolean;
  durationDays?: number | null;
  worsening?: boolean;
  existingConditions?: string[];
  recentSurgeryOrOtherInjury?: boolean;
  severity?: "mild" | "moderate" | "severe";
  pharmacistAvailable?: boolean | null;
}
export interface DecideResult {
  route: CareRoute;
  reasons: string[];
  messages: string[];
  condition: string | null;
  advice: string | null;
  disclaimer: string;
  emergencyBanner: string;
}
export declare function scanRedFlags(text?: string): {
  fever: boolean;
  pregnant: boolean;
  dangerSigns: string[];
};
export declare function mapTextToCondition(text?: string): string | null;
export declare function decide(raw?: DecideInput): DecideResult;