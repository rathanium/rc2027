import { describe, expect, it } from "vitest";
import { matchArtist, rankArtists, validateAppearanceTags } from "./matching";
import type { ArtistProfile, Character } from "./types";

const NOW = new Date("2026-12-11T00:00:00Z");

// The male-lead brief from the product vision.
const surya: Character = {
  id: "ch_surya",
  projectId: "p",
  name: "Surya",
  description: "",
  gender: "male",
  ageMin: 25,
  ageMax: 32,
  heightMinCm: 183, // 6'0"
  heightMaxCm: 191, // 6'3"
  bodyTypes: ["athletic"],
  appearanceTags: ["cat-shaped eyes"],
  languages: ["Kannada"],
  skills: [],
  experiencePref: "either",
  shootCity: "Bengaluru",
  shootState: "Karnataka",
  auditionInstructions: "",
  deadline: "2026-12-20",
  important: [],
  minorRole: false,
};

const base: ArtistProfile = {
  id: "a",
  userId: "u",
  displayName: "Test Artist",
  dateOfBirth: "1997-05-01", // 29
  gender: "male",
  city: "Mysuru",
  state: "Karnataka",
  willingToTravel: true,
  heightCm: 185, // 6'1"
  bodyType: "athletic",
  appearanceTags: ["cat-shaped eyes"],
  languages: [{ language: "Kannada", proficiency: "fluent" }],
  skills: [],
  experienceLevel: "experienced",
  credits: [],
  categories: [],
  visibility: "public",
  contactNeedsApproval: true,
  isMinor: false,
  media: [],
};

describe("matchArtist", () => {
  it("scores a full match at 100%", () => {
    const r = matchArtist(surya, base, NOW);
    expect(r.score).toBe(100);
    expect(r.unmatched).toHaveLength(0);
  });

  it("gives partial credit for a near miss and lists what does not match", () => {
    const r = matchArtist(surya, { ...base, heightCm: 180.3, appearanceTags: ["almond eyes"] }, NOW);
    expect(r.score).toBe(89);
    expect(r.unmatched.map((u) => u.key).sort()).toEqual(["appearance", "height"]);
    expect(r.unmatched.find((u) => u.key === "height")?.outcome).toBe("partial");
    expect(r.unmatched.find((u) => u.key === "appearance")?.outcome).toBe("miss");
  });

  it("skips requirements the filmmaker left blank", () => {
    const onlyAgeAndLanguage: Character = { ...surya, heightMinCm: undefined, heightMaxCm: undefined, bodyTypes: [], appearanceTags: [], shootCity: undefined };
    const r = matchArtist(onlyAgeAndLanguage, { ...base, heightCm: 150 }, NOW);
    expect(r.results.map((x) => x.key)).not.toContain("height");
    expect(r.score).toBe(100);
  });

  it("scores same-state artists who have not confirmed travel at half for location", () => {
    const r = matchArtist(surya, { ...base, willingToTravel: false, city: "Hubballi" }, NOW);
    expect(r.results.find((x) => x.key === "location")?.score).toBe(0.5);
  });

  it("flags important requirements that are not met without excluding the artist", () => {
    const r = matchArtist({ ...surya, important: ["height"] }, { ...base, heightCm: 170 }, NOW);
    expect(r.importantMisses.map((m) => m.key)).toEqual(["height"]);
    expect(r.score).toBeGreaterThan(0);
  });

  it("respects custom weights", () => {
    const heavyLanguage = { ...surya, weights: { languages: 100 } };
    const weak = matchArtist(heavyLanguage, { ...base, languages: [{ language: "Kannada", proficiency: "basic" as const }] }, NOW);
    expect(weak.score).toBeLessThan(60);
  });
});

describe("rankArtists", () => {
  it("never drops artists for a poor match, only orders them", () => {
    const poor = { ...base, id: "b", displayName: "Poor Match", dateOfBirth: "1960-01-01", heightCm: 160, languages: [] };
    const ranked = rankArtists(surya, [poor, base], NOW);
    expect(ranked.map((r) => r.artist.id)).toEqual(["a", "b"]);
  });

  it("only shows minors for roles written for minors", () => {
    const minor = { ...base, id: "m", isMinor: true };
    expect(rankArtists(surya, [minor], NOW)).toHaveLength(0);
    expect(rankArtists({ ...surya, minorRole: true }, [minor], NOW)).toHaveLength(1);
  });
});

describe("validateAppearanceTags", () => {
  it("rejects complexion and any tag outside the allowed list", () => {
    expect(validateAppearanceTags(["cat-shaped eyes", "beard"]).ok).toBe(true);
    expect(validateAppearanceTags(["fair complexion"]).rejected).toEqual(["fair complexion"]);
    expect(validateAppearanceTags(["wheatish"]).ok).toBe(false);
  });
});
