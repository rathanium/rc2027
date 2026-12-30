import { describe, expect, it } from "vitest";
import { listTalent, getOrg, getArtist, updateArtistPrivacy } from "./store";
import { matchesFilters, talentTitles, toRow, type TalentFilters } from "./talent-search";

const NOW = new Date("2026-12-30T00:00:00Z");
const find = (f: TalentFilters) => listTalent(getOrg("org_kaveri")).map((a) => toRow(a, a.id === "art_rohan")).filter((r) => matchesFilters(r, f, NOW)).map((r) => r.id);

describe("talent search", () => {
  it("lists every adult and never a child", () => {
    expect(find({})).toHaveLength(9);
    expect(find({ q: "Tara" })).toEqual([]);
  });

  it("leaves out hidden profiles, and verified-only profiles for unverified houses", () => {
    updateArtistPrivacy("art_vikram", { visibility: "hidden", contactNeedsApproval: true });
    expect(find({})).not.toContain("art_vikram");
    updateArtistPrivacy("art_vikram", { visibility: "verified_only", contactNeedsApproval: true });
    expect(listTalent(getOrg("org_ranga")).map((a) => a.id)).not.toContain("art_vikram");
  });

  it("searches name, skill, city and language together", () => {
    expect(find({ q: "kavya" })).toEqual(["art_kavya"]);
    expect(find({ q: "tulu udupi" }).sort()).toEqual(["art_ishita", "art_rohan"]);
  });

  it("combines filters", () => {
    expect(find({ gender: "male", age: "25-32", body: "athletic", eyes: "cat-shaped eyes" }).sort()).toEqual(["art_pranav", "art_rohan"]);
    expect(find({ kind: "singer" })).toEqual(["art_kavya"]);
    expect(find({ saved: "1" })).toEqual(["art_rohan"]);
  });

  it("filters by availability and leaves out artists who have not given a date", () => {
    expect(find({ available: "now" })).toContain("art_pranav");
    expect(find({ available: "now" })).not.toContain("art_kavya");
    expect(find({ available: "30" })).toContain("art_kavya");
    expect(find({ available: "30" })).not.toContain("art_vikram");
  });

  it("names what an artist does from their skills", () => {
    expect(talentTitles(getArtist("art_kavya")!)).toEqual(["Actor", "Dancer", "Singer"]);
  });

  it("sends no contact or private media to the browser", () => {
    expect(Object.keys(toRow(getArtist("art_kavya")!, false))).not.toEqual(expect.arrayContaining(["media"]));
  });
});
