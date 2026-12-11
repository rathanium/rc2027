// Explainable talent matching.
//
// Score = 100 x sum(w_i * s_i) / sum(w_i), over ONLY the requirements the filmmaker set.
// s_i is 0..1 with partial credit for near misses. The score orders results and explains
// them; it never hides or rejects an artist. Skin complexion is not a field, tag or input.

import type {
  ArtistProfile,
  BodyType,
  Character,
  Proficiency,
  RequirementKey,
  RequirementWeights,
} from "./types";

export const DEFAULT_WEIGHTS: RequirementWeights = {
  age: 20,
  languages: 20,
  location: 15,
  height: 15,
  skills: 10,
  experience: 10,
  bodyType: 5,
  appearance: 5,
};

/**
 * Role-relevant appearance traits that may be requested. Anything not on this list is
 * rejected when a character is saved, so complexion or similar terms cannot be added.
 */
export const ALLOWED_APPEARANCE_TAGS = [
  "cat-shaped eyes",
  "almond eyes",
  "round eyes",
  "beard",
  "moustache",
  "clean shaven",
  "long hair",
  "short hair",
  "curly hair",
  "bald",
  "tattoos",
  "dimples",
  "freckles",
  "glasses",
] as const;

const BLOCKED_TERMS = ["complexion", "fair", "dark skin", "skin tone", "wheatish", "dusky", "skin colour", "skin color"];

export function validateAppearanceTags(tags: string[]): { ok: boolean; rejected: string[] } {
  const allowed = new Set<string>(ALLOWED_APPEARANCE_TAGS);
  const rejected = tags.filter((t) => {
    const lower = t.trim().toLowerCase();
    return !allowed.has(lower) || BLOCKED_TERMS.some((b) => lower.includes(b));
  });
  return { ok: rejected.length === 0, rejected };
}

const PROFICIENCY_SCORE: Record<Proficiency, number> = {
  native: 1,
  fluent: 1,
  conversational: 0.6,
  basic: 0.3,
};

const ADJACENT_BODY: Array<[BodyType, BodyType]> = [
  ["athletic", "lean"],
  ["slim", "lean"],
  ["athletic", "average"],
  ["average", "heavy"],
];

export interface RequirementResult {
  key: RequirementKey;
  label: string;
  weight: number;
  score: number; // 0..1
  outcome: "match" | "partial" | "miss";
  detail: string;
  important: boolean;
}

export interface MatchResult {
  score: number; // 0..100, rounded
  results: RequirementResult[];
  matched: RequirementResult[];
  unmatched: RequirementResult[]; // partial or miss
  importantMisses: RequirementResult[];
}

export function ageOn(dateOfBirth: string, on: Date = new Date()): number {
  const dob = new Date(dateOfBirth + "T00:00:00Z");
  let age = on.getUTCFullYear() - dob.getUTCFullYear();
  const m = on.getUTCMonth() - dob.getUTCMonth();
  if (m < 0 || (m === 0 && on.getUTCDate() < dob.getUTCDate())) age -= 1;
  return age;
}

export function cmToFeet(cm: number): string {
  const totalIn = Math.round(cm / 2.54);
  return `${Math.floor(totalIn / 12)}’${totalIn % 12}″`;
}

const clamp01 = (n: number) => Math.max(0, Math.min(1, n));
const rangeScore = (v: number, min: number | undefined, max: number | undefined, falloff: number) => {
  const lo = min ?? -Infinity;
  const hi = max ?? Infinity;
  if (v >= lo && v <= hi) return 1;
  const dist = v < lo ? lo - v : v - hi;
  return clamp01(1 - dist / falloff);
};
const norm = (s: string) => s.trim().toLowerCase();
const outcomeOf = (s: number): RequirementResult["outcome"] => (s >= 0.999 ? "match" : s > 0 ? "partial" : "miss");

export function matchArtist(character: Character, artist: ArtistProfile, now: Date = new Date()): MatchResult {
  const weights = { ...DEFAULT_WEIGHTS, ...(character.weights ?? {}) };
  const important = new Set(character.important);
  const out: RequirementResult[] = [];
  const push = (key: RequirementKey, label: string, score: number, detail: string) => {
    if (weights[key] <= 0) return;
    out.push({ key, label, weight: weights[key], score, outcome: outcomeOf(score), detail, important: important.has(key) });
  };

  if (character.ageMin != null || character.ageMax != null) {
    const age = ageOn(artist.dateOfBirth, now);
    const s = rangeScore(age, character.ageMin, character.ageMax, 3);
    const range = `${character.ageMin ?? "any"} to ${character.ageMax ?? "any"}`;
    push("age", `Age ${range}`, s, s === 1 ? `Age ${age}` : `Age ${age}, outside ${range}`);
  }

  if (character.languages.length) {
    const per = character.languages.map((lang) => {
      const skill = artist.languages.find((l) => norm(l.language) === norm(lang));
      return { lang, s: skill ? PROFICIENCY_SCORE[skill.proficiency] : 0, prof: skill?.proficiency };
    });
    const s = per.reduce((a, p) => a + p.s, 0) / per.length;
    const detail = per.map((p) => `${p.lang}${p.prof ? ` (${p.prof})` : " (not listed)"}`).join(", ");
    push("languages", character.languages.join(" and "), s, detail);
  }

  if (character.shootCity) {
    let s = 0;
    let detail = `Based in ${artist.city}`;
    if (norm(artist.city) === norm(character.shootCity)) s = 1;
    else if (artist.willingToTravel) {
      s = 1;
      detail += ", willing to travel";
    } else if (character.shootState && norm(artist.state) === norm(character.shootState)) {
      s = 0.5;
      detail += ", same state, travel not confirmed";
    }
    push("location", `${character.shootCity} or willing to travel`, s, detail);
  }

  if (character.heightMinCm != null || character.heightMaxCm != null) {
    const s = rangeScore(artist.heightCm, character.heightMinCm, character.heightMaxCm, 8);
    const lo = character.heightMinCm != null ? cmToFeet(character.heightMinCm) : "any";
    const hi = character.heightMaxCm != null ? cmToFeet(character.heightMaxCm) : "any";
    push("height", `Height ${lo} to ${hi}`, s, `${cmToFeet(artist.heightCm)} (${artist.heightCm} cm)`);
  }

  if (character.skills.length) {
    const have = new Set(artist.skills.map(norm));
    const hit = character.skills.filter((sk) => have.has(norm(sk)));
    push("skills", character.skills.join(", "), hit.length / character.skills.length, hit.length ? `Has ${hit.join(", ")}` : "None listed");
  }

  if (character.experiencePref !== "either") {
    const s = artist.experienceLevel === character.experiencePref ? 1 : 0;
    push("experience", character.experiencePref === "fresher" ? "Fresher" : "Experienced", s, artist.experienceLevel === "fresher" ? "Fresher" : "Experienced");
  } else {
    push("experience", "Fresher or experienced", 1, artist.experienceLevel === "fresher" ? "Fresher" : "Experienced");
  }

  if (character.bodyTypes.length) {
    let s = 0;
    if (character.bodyTypes.includes(artist.bodyType)) s = 1;
    else if (character.bodyTypes.some((b) => ADJACENT_BODY.some(([x, y]) => (x === b && y === artist.bodyType) || (y === b && x === artist.bodyType)))) s = 0.5;
    push("bodyType", character.bodyTypes.map(capitalise).join(" or "), s, capitalise(artist.bodyType));
  }

  const tags = character.appearanceTags.filter((t) => validateAppearanceTags([t]).ok);
  if (tags.length) {
    const have = new Set(artist.appearanceTags.map(norm));
    const hit = tags.filter((t) => have.has(norm(t)));
    push("appearance", tags.map(capitalise).join(", "), hit.length / tags.length, hit.length ? hit.map(capitalise).join(", ") : "Not listed");
  }

  const totalW = out.reduce((a, r) => a + r.weight, 0);
  const score = totalW === 0 ? 0 : Math.round((100 * out.reduce((a, r) => a + r.weight * r.score, 0)) / totalW);
  return {
    score,
    results: out,
    matched: out.filter((r) => r.outcome === "match"),
    unmatched: out.filter((r) => r.outcome !== "match"),
    importantMisses: out.filter((r) => r.important && r.outcome !== "match"),
  };
}

/** Rank artists for a character. Nobody is dropped: everyone is returned, best match first. */
export function rankArtists(character: Character, artists: ArtistProfile[], now: Date = new Date()) {
  return artists
    .filter((a) => !character.gender || character.gender === "any" || a.gender === character.gender)
    .filter((a) => !a.isMinor || character.minorRole) // minors only surface for roles written for minors
    .map((artist) => ({ artist, match: matchArtist(character, artist, now) }))
    .sort((a, b) => b.match.score - a.match.score || a.artist.displayName.localeCompare(b.artist.displayName));
}

function capitalise(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
