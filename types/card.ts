export interface VisitingCard {
  id: string;
  name: string;
  designation: string;
  bio: string;
  company: string;
  email: string;
  phone: string;
  linkedin: string;
  profileColor: string;
  createdAt: string;
}

export const PRESET_COLORS = [
  { label: "Indigo",  hex: "#4F46E5" },
  { label: "Blue",    hex: "#2563EB" },
  { label: "Emerald", hex: "#059669" },
  { label: "Rose",    hex: "#E11D48" },
  { label: "Amber",   hex: "#D97706" },
  { label: "Slate",   hex: "#475569" },
] as const;

export type PresetColor = typeof PRESET_COLORS[number]["hex"];
