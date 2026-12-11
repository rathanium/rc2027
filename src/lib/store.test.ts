import { describe, expect, it } from "vitest";
import * as store from "./store";

describe("casting loop (demo store)", () => {
  it("artist applies, the house is notified, a status change notifies the artist", () => {
    const app = store.apply("ch_gowri", "art_kavya", ["m_k1"], "Happy to travel");
    expect(app.matchSnapshot).toBeGreaterThan(0);
    expect(store.applicationsForCharacter("ch_gowri").map((a) => a.id)).toContain(app.id);
    expect(store.notificationsFor("u_raghav")[0].text).toContain("Kavya Shetty applied for Gowri");

    store.setApplicationStatus(app.id, "shortlisted");
    expect(store.notificationsFor("u_kavya")[0].text).toContain("Kaveri Talkies shortlisted you for Gowri");
  });

  it("applying twice returns the same application", () => {
    const a = store.apply("ch_gowri", "art_kavya", []);
    const b = store.apply("ch_gowri", "art_kavya", []);
    expect(a.id).toBe(b.id);
  });

  it("refuses a role that asks for complexion", () => {
    expect(() =>
      store.createCharacter({ ...store.getCharacter("ch_surya")!, appearanceTags: ["fair complexion"] }),
    ).toThrow(/not allowed/);
  });

  it("keeps a minor's application from the house until a guardian approves", () => {
    const app = store.apply("ch_chinnu", "art_tara", []);
    expect(store.applicationsForCharacter("ch_chinnu").map((a) => a.id)).not.toContain(app.id);
  });

  it("does not recommend child roles to adults", () => {
    const ids = store.recommendedCalls("art_kavya").map((r) => r.call.character.id);
    expect(ids).not.toContain("ch_chinnu");
    expect(ids).not.toContain("ch_surya"); // male-only role
  });
});

describe("Discover", () => {
  const kavya = store.getUser("u_kavya")!;
  const raghav = store.getUser("u_raghav")!;

  it("never shows a child's profile, even if posted", () => {
    const feed = store.listDiscover(raghav);
    expect(feed.some((p) => p.refId === "art_tara")).toBe(false);
  });

  it("refuses private items and other people's things", () => {
    expect(() => store.setOnDiscover(kavya, "photo", "m_k5", true)).toThrow(/photos/i); // a video
    expect(() => store.setOnDiscover(kavya, "photo", "m_x", true)).toThrow();
    expect(() => store.setOnDiscover(kavya, "profile", "art_pranav", true)).toThrow(/own profile/);
    expect(() => store.setOnDiscover(raghav, "audition", "ch_asha", true)).toThrow(/own house/);
  });

  it("marks profile spotlights as paid and can take posts off again", () => {
    const post = store.setOnDiscover(kavya, "profile", "art_kavya", true)!;
    expect(post.paid).toBe(true);
    expect(store.isOnDiscover("profile", "art_kavya")).toBe(true);
    store.setOnDiscover(kavya, "profile", "art_kavya", false);
    expect(store.isOnDiscover("profile", "art_kavya")).toBe(false);
  });

  it("hides a verified-only profile from other artists but shows it to verified filmmakers", () => {
    store.updateArtistPrivacy("art_ishita", { visibility: "verified_only", contactNeedsApproval: true });
    expect(store.listDiscover(kavya).some((p) => p.refId === "art_ishita")).toBe(false);
    expect(store.listDiscover(raghav).some((p) => p.refId === "art_ishita")).toBe(true);
    store.updateArtistPrivacy("art_ishita", { visibility: "public", contactNeedsApproval: true });
  });

  it("toggles likes", () => {
    const id = store.listDiscover(kavya)[0].id;
    const first = store.toggleDiscoverLike("u_admin", id);
    expect(store.toggleDiscoverLike("u_admin", id)).toBe(!first);
  });
});
