// Search and filters for "Find talent". Pure functions, used by the server page for
// results and by the filter form for its live count.
import { ageOn } from "./matching";
import type { ArtistProfile, BodyType, ExperienceLevel, Gender } from "./types";

export type TalentKind = "dancer" | "singer" | "model";
export const KIND_LABEL: Record<TalentKind, string> = { dancer: "Dancer", singer: "Singer", model: "Model" };
const KIND_SKILLS: Record<TalentKind, RegExp> = {
  dancer: /dance|bharatanatyam|kathak|yakshagana|choreograph/i,
  singer: /vocal|sing/i,
  model: /model/i,
};

export const isKind = (a: Pick<ArtistProfile, "skills">, k: TalentKind) => a.skills.some((s) => KIND_SKILLS[k].test(s));
/** "Actor", "Dancer"... Everyone on the platform is castable, so everyone is an actor first. */
export const talentTitles = (a: Pick<ArtistProfile, "skills">) => ["Actor", ...(Object.keys(KIND_LABEL) as TalentKind[]).filter((k) => isKind(a, k)).map((k) => KIND_LABEL[k])];

export const AGE_RANGES = ["18-24", "25-32", "33-45", "46-99"] as const;
export const HEIGHT_RANGES: Record<string, { label: string; min: number; max: number }> = {
  short: { label: "Under 5’4″", min: 0, max: 162.5 },
  mid: { label: "5’4″ to 5’8″", min: 162.5, max: 174 },
  tall: { label: "5’9″ to 6’0″", min: 174, max: 184 },
  xtall: { label: "Over 6’0″", min: 184, max: 300 },
};
export const HAIR_TAGS = ["long hair", "short hair", "curly hair", "bald"] as const;
export const EYE_TAGS = ["cat-shaped eyes", "almond eyes", "round eyes"] as const;

export interface TalentFilters {
  q?: string;
  kind?: string;
  age?: string;
  gender?: string;
  height?: string;
  city?: string;
  skill?: string;
  hair?: string;
  eyes?: string;
  body?: string;
  experience?: string;
  available?: string; // "now" or "30"
  saved?: string; // "1"
}
export const FILTER_KEYS = ["q", "kind", "age", "gender", "height", "city", "skill", "hair", "eyes", "body", "experience", "available", "saved"] as const;

/** Only what the filters need, so the browser never receives contact or private fields. */
export type TalentRow = Pick<ArtistProfile, "id" | "displayName" | "displayNameKn" | "dateOfBirth" | "gender" | "city" | "heightCm" | "bodyType" | "appearanceTags" | "skills" | "experienceLevel" | "availableFrom"> & { languages: string[]; saved: boolean; child: boolean };

export const toRow = (a: ArtistProfile, saved: boolean): TalentRow => ({
  id: a.id,
  displayName: a.displayName,
  displayNameKn: a.displayNameKn,
  dateOfBirth: a.dateOfBirth,
  gender: a.gender,
  city: a.city,
  heightCm: a.heightCm,
  bodyType: a.bodyType,
  appearanceTags: a.appearanceTags,
  skills: a.skills,
  experienceLevel: a.experienceLevel,
  availableFrom: a.availableFrom,
  languages: a.languages.map((l) => l.language),
  saved,
  child: a.isMinor, // only ever listed under a role written for a child
});

export function matchesFilters(a: TalentRow, f: TalentFilters, now: Date = new Date()): boolean {
  if (f.q) {
    const hay = [a.displayName, a.displayNameKn ?? "", a.city, ...a.skills, ...a.languages, ...talentTitles(a)].join(" ").toLowerCase();
    if (!f.q.toLowerCase().split(/\s+/).filter(Boolean).every((w) => hay.includes(w))) return false;
  }
  if (f.kind && f.kind in KIND_LABEL && !isKind(a, f.kind as TalentKind)) return false;
  if (f.age) {
    const [lo, hi] = f.age.split("-").map(Number);
    const age = ageOn(a.dateOfBirth, now);
    if (age < lo || age > hi) return false;
  }
  if (f.gender && a.gender !== (f.gender as Gender)) return false;
  const h = f.height ? HEIGHT_RANGES[f.height] : undefined;
  if (h && (a.heightCm < h.min || a.heightCm >= h.max)) return false;
  if (f.city && a.city.toLowerCase() !== f.city.toLowerCase()) return false;
  if (f.skill && !a.skills.includes(f.skill)) return false;
  if (f.hair && !a.appearanceTags.includes(f.hair)) return false;
  if (f.eyes && !a.appearanceTags.includes(f.eyes)) return false;
  if (f.body && a.bodyType !== (f.body as BodyType)) return false;
  if (f.experience && a.experienceLevel !== (f.experience as ExperienceLevel)) return false;
  if (f.available) {
    const by = new Date(now.getTime() + (f.available === "30" ? 30 : 0) * 86_400_000).toISOString().slice(0, 10);
    if (!a.availableFrom || a.availableFrom > by) return false;
  }
  if (f.saved && !a.saved) return false;
  return true;
}
