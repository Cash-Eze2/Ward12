// Type declarations for sampleDirectory.js (the .js file itself is kept byte-for-byte as supplied).
export interface DirectoryPlace {
  id: string;
  name: string;
  type: "pharmacy" | "clinic" | "emergency";
  area: string;
  hours: string;
  services: string[];
}
export declare const SAMPLE_DIRECTORY: DirectoryPlace[];
export declare const DIRECTORY_LABEL: string;
export declare const AREAS: string[];
export declare function findPlace(
  type: string,
  area?: string,
  service?: string,
): DirectoryPlace | null;
