// SAMPLE DATA. Fictional places for the demo only. Not a real directory.
export const SAMPLE_DIRECTORY = [
  { id: "p1", name: "Sample Greenfield Pharmacy", type: "pharmacy", area: "Greenfield", hours: "08:00-20:00", services: ["oral rehydration", "wound care", "skin care", "pharmacist on site"] },
  { id: "p2", name: "Sample Riverside Pharmacy", type: "pharmacy", area: "Riverside", hours: "09:00-18:00", services: ["oral rehydration", "allergy advice", "pharmacist on site"] },
  { id: "p3", name: "Sample Hilltop Pharmacy", type: "pharmacy", area: "Hilltop", hours: "08:00-22:00", services: ["wound care", "skin care", "pharmacist on site"] },
  { id: "c1", name: "Sample Greenfield Health Clinic", type: "clinic", area: "Greenfield", hours: "08:00-17:00", services: ["fever testing", "child health", "antenatal care"] },
  { id: "c2", name: "Sample Riverside Community Clinic", type: "clinic", area: "Riverside", hours: "07:00-19:00", services: ["fever testing", "chronic condition care"] },
  { id: "h1", name: "Sample District Hospital (Emergency)", type: "emergency", area: "Greenfield", hours: "24 hours", services: ["emergency care"] },
];
export const DIRECTORY_LABEL = "Sample data. These places are fictional.";
export const AREAS = [...new Set(SAMPLE_DIRECTORY.map((p) => p.area))];
export function findPlace(type, area, service) {
  const inType = SAMPLE_DIRECTORY.filter((p) => p.type === type);
  const inArea = inType.filter((p) => p.area === area);
  const pick = (list) => (service ? list.find((p) => p.services.includes(service)) : null) || list[0] || null;
  return pick(inArea) || pick(inType);
}