// Data access. Demo mode keeps everything in memory (resets when the server restarts),
// so the app runs with no setup. With Supabase keys set, swap these functions for
// Supabase queries against the schema in supabase/migrations (same signatures).
import { demoApplications, demoArtists, demoCharacters, demoDiscover, demoNotifications, demoOrgs, demoProjects, demoUsers } from "./demo-data";
import { matchArtist, rankArtists, validateAppearanceTags } from "./matching";
import type { Application, ApplicationStatus, ArtistProfile, CastingCall, Character, DiscoverKind, DiscoverPost, Notification, Organisation, Project, User } from "./types";

interface DB {
  orgs: Organisation[];
  projects: Project[];
  characters: Character[];
  artists: ArtistProfile[];
  applications: Application[];
  notifications: Notification[];
  users: User[];
  saves: Record<string, string[]>; // userId -> characterIds
  shortlists: Record<string, string[]>; // filmmaker userId -> artistIds
  follows: Record<string, string[]>; // userId -> orgIds / projectIds
  reports: { id: string; reporterId: string; targetType: string; targetId: string; reason: string; details?: string; createdAt: string }[];
  discover: DiscoverPost[];
}

const g = globalThis as unknown as { __reelchairDb?: DB };
const db: DB = (g.__reelchairDb ??= {
  orgs: structuredClone(demoOrgs),
  projects: structuredClone(demoProjects),
  characters: structuredClone(demoCharacters),
  artists: structuredClone(demoArtists),
  applications: structuredClone(demoApplications),
  notifications: structuredClone(demoNotifications),
  users: structuredClone(demoUsers),
  saves: { u_kavya: ["ch_meera"] },
  shortlists: {},
  follows: { u_kavya: ["org_kaveri"] },
  reports: [],
  discover: structuredClone(demoDiscover),
});
db.discover ??= structuredClone(demoDiscover); // a server started before Discover existed
db.shortlists ??= {};

const id = (prefix: string) => `${prefix}_${Math.random().toString(36).slice(2, 9)}`;
const nowIso = () => new Date().toISOString();

// ---------- lookups ----------
export const getUser = (userId: string) => db.users.find((u) => u.id === userId);
export const getOrg = (orgId: string) => db.orgs.find((o) => o.id === orgId);
export const getProject = (projectId: string) => db.projects.find((p) => p.id === projectId);
export const getCharacter = (characterId: string) => db.characters.find((c) => c.id === characterId);
export const getArtist = (artistId: string) => db.artists.find((a) => a.id === artistId);
export const listOrgs = () => db.orgs;

function toCall(c: Character): CastingCall | undefined {
  const project = getProject(c.projectId);
  const org = project && getOrg(project.orgId);
  return project && org ? { character: c, project, org } : undefined;
}

/** Open casting calls: approved projects, verified houses, deadline not passed. */
export function listOpenCalls(opts: { type?: string; q?: string } = {}): CastingCall[] {
  const today = new Date().toISOString().slice(0, 10);
  const q = opts.q?.trim().toLowerCase();
  return db.characters
    .map(toCall)
    .filter((c): c is CastingCall => !!c)
    .filter((c) => c.project.approved && c.org.verified && c.character.deadline >= today)
    .filter((c) => !opts.type || c.project.type === opts.type)
    .filter((c) => !q || [c.character.name, c.project.title, c.org.name, c.project.genre].some((s) => s.toLowerCase().includes(q)));
}

export function getCall(characterId: string) {
  const c = getCharacter(characterId);
  return c ? toCall(c) : undefined;
}

/** Calls ranked by fit for one artist. Minor-only roles show only to minors (via guardians), and vice versa. */
export function recommendedCalls(artistId: string, opts: { type?: string; q?: string } = {}) {
  const artist = getArtist(artistId);
  if (!artist) return [];
  return listOpenCalls(opts)
    .filter((c) => c.character.minorRole === artist.isMinor)
    .filter((c) => !c.character.gender || c.character.gender === "any" || c.character.gender === artist.gender)
    .map((call) => ({ call, match: matchArtist(call.character, artist) }))
    .sort((a, b) => b.match.score - a.match.score);
}

export function rankTalent(characterId: string) {
  const c = getCharacter(characterId);
  if (!c) return [];
  return rankArtists(c, db.artists.filter((a) => a.visibility !== "hidden"));
}

/** Artists a verified house may browse. Hidden and child profiles are never listed. */
export const listTalent = (org?: Organisation) =>
  db.artists.filter((a) => !a.isMinor && a.visibility !== "hidden" && (a.visibility === "public" || !!org?.verified));

// ---------- saves & follows ----------
export const shortlistedArtistIds = (userId: string) => db.shortlists[userId] ?? [];
/** A filmmaker's private list of interesting artists, not tied to a role. The artist is not notified. */
export function toggleShortlistArtist(userId: string, artistId: string) {
  const s = shortlistedArtistIds(userId);
  db.shortlists[userId] = s.includes(artistId) ? s.filter((x) => x !== artistId) : [...s, artistId];
}
export const savedIds = (userId: string) => db.saves[userId] ?? [];
export function toggleSave(userId: string, characterId: string) {
  const s = savedIds(userId);
  db.saves[userId] = s.includes(characterId) ? s.filter((x) => x !== characterId) : [...s, characterId];
}
export const followedIds = (userId: string) => db.follows[userId] ?? [];
export function toggleFollow(userId: string, targetId: string) {
  const f = followedIds(userId);
  db.follows[userId] = f.includes(targetId) ? f.filter((x) => x !== targetId) : [...f, targetId];
}

// ---------- applications ----------
export const getApplication = (appId: string) => db.applications.find((a) => a.id === appId);

export const applicationsForArtist = (artistId: string) =>
  db.applications.filter((a) => a.artistId === artistId).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

export const applicationsForCharacter = (characterId: string) =>
  db.applications
    .filter((a) => a.characterId === characterId)
    // a minor's application reaches the house only after a guardian approves it
    .filter((a) => !getArtist(a.artistId)?.isMinor || !!a.guardianApprovedAt)
    .sort((a, b) => b.matchSnapshot - a.matchSnapshot);

export function apply(characterId: string, artistId: string, mediaIds: string[], note?: string): Application {
  const existing = db.applications.find((a) => a.characterId === characterId && a.artistId === artistId);
  if (existing) return existing;
  const c = getCharacter(characterId);
  const artist = getArtist(artistId);
  if (!c || !artist) throw new Error("Unknown role or artist");
  const app: Application = { id: id("app"), characterId, artistId, mediaIds, note, status: "applied", round: 0, matchSnapshot: matchArtist(c, artist).score, createdAt: nowIso(), updatedAt: nowIso() };
  db.applications.push(app);
  const project = getProject(c.projectId);
  for (const u of db.users.filter((u) => u.orgId === project?.orgId)) {
    notify(u.id, "application", `${artist.displayName} applied for ${c.name} (${app.matchSnapshot}% match).`, `/studio/applications?character=${c.id}`);
  }
  return app;
}

const STATUS_TEXT: Partial<Record<ApplicationStatus, string>> = {
  viewed: "viewed your application",
  shortlisted: "shortlisted you",
  invited: "invited you to audition",
  audition: "moved you to the next audition round",
  selected: "selected you",
  not_selected: "did not select you this time. Your profile stays visible to them",
};

export function setApplicationStatus(appId: string, status: ApplicationStatus) {
  const app = db.applications.find((a) => a.id === appId);
  if (!app) return;
  app.status = status;
  if (status === "audition") app.round += 1;
  app.updatedAt = nowIso();
  const c = getCharacter(app.characterId);
  const p = c && getProject(c.projectId);
  const o = p && getOrg(p.orgId);
  const artist = getArtist(app.artistId);
  const msg = STATUS_TEXT[status];
  if (artist && msg && c && o) notify(artist.userId, "status", `${o.name} ${msg} for ${c.name} in ${p!.title}.`, "/artist/auditions");
}

/** Filmmaker invites an artist who has not applied. Creates an application in "invited". */
export function invite(characterId: string, artistId: string) {
  let app = db.applications.find((a) => a.characterId === characterId && a.artistId === artistId);
  if (!app) {
    app = apply(characterId, artistId, [], "Invited by the casting team");
  }
  setApplicationStatus(app.id, "invited");
}

// ---------- projects ----------
export const projectsForOrg = (orgId: string) => db.projects.filter((p) => p.orgId === orgId);
export const charactersForProject = (projectId: string) => db.characters.filter((c) => c.projectId === projectId);

export function createProject(input: Omit<Project, "id" | "approved">): Project {
  const org = getOrg(input.orgId);
  if (!org?.verified) throw new Error("Only verified production houses can publish projects.");
  // Demo mode auto-approves; in production a new project waits in the admin moderation queue.
  const p: Project = { ...input, id: id("prj"), approved: true };
  db.projects.push(p);
  return p;
}

export function createCharacter(input: Omit<Character, "id">): Character {
  const tags = validateAppearanceTags(input.appearanceTags);
  if (!tags.ok) throw new Error(`These appearance requirements are not allowed: ${tags.rejected.join(", ")}`);
  if (input.ageMin != null && input.ageMax != null && input.ageMin > input.ageMax) throw new Error("Minimum age is above maximum age.");
  const c: Character = { ...input, id: id("ch") };
  db.characters.push(c);
  // recommend the new role to strong matches
  for (const { artist, match } of rankArtists(c, db.artists).slice(0, 20)) {
    if (match.score >= 80) notify(artist.userId, "recommendation", `A new role fits your profile: ${c.name} (${match.score}% fit).`, `/artist/calls/${c.id}`);
  }
  return c;
}

// ---------- notifications & safety ----------
export function notify(userId: string, kind: Notification["kind"], text: string, href?: string) {
  db.notifications.unshift({ id: id("n"), userId, kind, text, href, createdAt: nowIso(), read: false });
}
export const notificationsFor = (userId: string) => db.notifications.filter((n) => n.userId === userId);
export function markAllRead(userId: string) {
  for (const n of db.notifications) if (n.userId === userId) n.read = true;
}

export function updateArtistPrivacy(artistId: string, patch: Pick<ArtistProfile, "visibility" | "contactNeedsApproval">) {
  const a = getArtist(artistId);
  if (a) Object.assign(a, patch);
}

export function report(reporterId: string, targetType: string, targetId: string, reason: string, details?: string) {
  db.reports.push({ id: id("rep"), reporterId, targetType, targetId, reason, details, createdAt: nowIso() });
}
export const listReports = () => db.reports;

// ---------- Discover ----------
export const findMedia = (mediaId: string) => {
  for (const a of db.artists) {
    const m = a.media.find((x) => x.id === mediaId);
    if (m) return { artist: a, media: m };
  }
  return undefined;
};

const isVerifiedFilmmaker = (u?: User) => !!u && (u.role === "admin" || (u.role === "filmmaker" && !!u.orgId && !!getOrg(u.orgId)?.verified));

/** Whether a viewer may see an artist on Discover. Minors never appear; hidden profiles never appear. */
export function artistVisibleOnDiscover(a: ArtistProfile, viewer?: User) {
  if (a.isMinor || a.visibility === "hidden") return false;
  return a.visibility === "public" || isVerifiedFilmmaker(viewer) || viewer?.artistId === a.id;
}

/** Whether a post should show right now (checks again at read time, in case things changed after posting). */
function postVisible(p: DiscoverPost, viewer?: User): boolean {
  switch (p.kind) {
    case "photo": {
      const f = findMedia(p.refId);
      return !!f && f.media.kind === "photo" && !f.media.private && artistVisibleOnDiscover(f.artist, viewer);
    }
    case "profile": {
      const a = getArtist(p.refId);
      return !!a && artistVisibleOnDiscover(a, viewer);
    }
    case "audition": {
      const today = new Date().toISOString().slice(0, 10);
      const call = getCall(p.refId);
      return !!call && call.project.approved && call.org.verified && call.character.deadline >= today;
    }
    case "poster": {
      const pr = getProject(p.refId);
      return !!pr && pr.approved && !!getOrg(pr.orgId)?.verified;
    }
  }
}

/** Newest first; paid profile spotlights are lifted ahead of other posts from the same day. */
export function listDiscover(viewer?: User): DiscoverPost[] {
  const day = (p: DiscoverPost) => p.createdAt.slice(0, 10);
  return db.discover
    .filter((p) => postVisible(p, viewer))
    .sort((a, b) => day(b).localeCompare(day(a)) || Number(!!b.paid) - Number(!!a.paid) || b.createdAt.localeCompare(a.createdAt));
}

export const isOnDiscover = (kind: DiscoverKind, refId: string) => db.discover.some((p) => p.kind === kind && p.refId === refId);

/** Put something on Discover, or take it off. Throws when the user may not post it. */
export function setOnDiscover(user: User, kind: DiscoverKind, refId: string, on: boolean): DiscoverPost | undefined {
  const allowed = (() => {
    switch (kind) {
      case "photo": {
        const f = findMedia(refId);
        if (!f || f.artist.id !== user.artistId) return "You can only post your own photos.";
        if (f.media.kind !== "photo") return "Only photos can go on Discover.";
        if (f.media.private) return "Private items cannot go on Discover. Make it public first.";
        if (f.artist.isMinor) return "Child profiles never appear on Discover.";
        return "";
      }
      case "profile": {
        const a = getArtist(refId);
        if (!a || a.id !== user.artistId) return "You can only spotlight your own profile.";
        if (a.isMinor) return "Child profiles never appear on Discover.";
        if (a.visibility === "hidden") return "Your profile is hidden. Change your privacy setting first.";
        return "";
      }
      case "audition": {
        const call = getCall(refId);
        if (!call || call.org.id !== user.orgId) return "You can only post your own house's roles.";
        if (!call.project.approved) return "This project is waiting for approval.";
        return "";
      }
      case "poster": {
        const pr = getProject(refId);
        if (!pr || pr.orgId !== user.orgId) return "You can only post your own house's posters.";
        if (!pr.approved) return "This project is waiting for approval.";
        return "";
      }
    }
  })();
  if (allowed) throw new Error(allowed);
  const existing = db.discover.find((p) => p.kind === kind && p.refId === refId);
  if (!on) {
    db.discover = db.discover.filter((p) => p !== existing);
    return undefined;
  }
  if (existing) return existing;
  // Profile spotlights are a paid placement. Payments are off during launch, so they are free for now.
  const post: DiscoverPost = { id: id("dp"), kind, refId, postedBy: user.id, createdAt: nowIso(), likes: [], ...(kind === "profile" ? { paid: true } : {}) };
  db.discover.unshift(post);
  return post;
}

export function toggleDiscoverLike(userId: string, postId: string): boolean {
  const p = db.discover.find((x) => x.id === postId);
  if (!p) return false;
  const liked = p.likes.includes(userId);
  p.likes = liked ? p.likes.filter((u) => u !== userId) : [...p.likes, userId];
  return !liked;
}
