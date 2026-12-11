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
