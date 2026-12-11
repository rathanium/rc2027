// Turns Discover posts into the plain data the full-screen feed shows.
import { PROJECT_TYPE_LABEL, formatDate } from "./format";
import { ageOn, cmToFeet, matchArtist } from "./matching";
import { findMedia, getArtist, getCall, getOrg, getProject, listDiscover } from "./store";
import type { DiscoverKind, User } from "./types";

export interface DiscoverCard {
  id: string;
  kind: DiscoverKind;
  title: string;
  label: string; // small caps line under the title
  badge?: string; // e.g. "Spotlight", "Casting call", "Poster release"
  verified: boolean;
  art: { from: string; to: string; glow: string; motif: "portrait" | "poster" | "slate" };
  initials: string;
  imageUrl?: string; // an uploaded photo, shown full screen instead of placeholder art
  titleKn?: string;
  description: string;
  facts: { label: string; value: string }[];
  link?: { href: string; label: string };
  likes: number;
  liked: boolean;
  fit?: number; // the viewer's match %, for casting calls
}

// Warm, cinematic placeholder palettes until real photos are uploaded.
const PALETTES = [
  { from: "#2a1a12", to: "#7a3b1d", glow: "#f2a65a" },
  { from: "#101c2b", to: "#2c5364", glow: "#8fd3f4" },
  { from: "#1f1029", to: "#5b2a6e", glow: "#e0a3ff" },
  { from: "#13201a", to: "#2f5d46", glow: "#b6e3a8" },
  { from: "#2b1318", to: "#8a2f3b", glow: "#ffb199" },
  { from: "#1d1a14", to: "#5c4a2a", glow: "#e9c98b" },
];
const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const palette = (key: string) => PALETTES[hash(key) % PALETTES.length];
const initialsOf = (name: string) => name.split(" ").map((w) => w[0]).slice(0, 2).join("");

export function discoverFeed(viewer: User): DiscoverCard[] {
  const viewerArtist = viewer.artistId ? getArtist(viewer.artistId) : undefined;
  const cards: DiscoverCard[] = [];
  for (const p of listDiscover(viewer)) {
    const base = { id: p.id, kind: p.kind, likes: p.likes.length, liked: p.likes.includes(viewer.id) };
    if (p.kind === "photo" || p.kind === "profile") {
      const artist = p.kind === "photo" ? findMedia(p.refId)?.artist : getArtist(p.refId);
      if (!artist) continue;
      const media = p.kind === "photo" ? findMedia(p.refId)?.media : undefined;
      const roles = artist.skills.slice(0, 2).join(" · ");
      cards.push({
        ...base,
        title: artist.displayName,
        titleKn: artist.displayNameKn,
        label: ["Actor", roles].filter(Boolean).join(" · "),
        badge: p.kind === "profile" ? "Spotlight" : undefined,
        verified: false,
        art: { ...palette(p.refId), motif: "portrait" },
        initials: initialsOf(artist.displayName),
        imageUrl: media?.url ?? artist.media.find((m) => m.kind === "photo" && !m.private && m.url)?.url,
        description: media ? `${media.title}. ${artist.bio ?? ""}`.trim() : artist.bio ?? "",
        facts: [
          { label: "City", value: artist.city },
          { label: "Age", value: String(ageOn(artist.dateOfBirth)) },
          { label: "Height", value: cmToFeet(artist.heightCm) },
          { label: "Languages", value: artist.languages.map((l) => l.language).join(", ") },
          ...(artist.credits.length ? [{ label: "Credits", value: artist.credits.slice(0, 2).join("; ") }] : []),
        ],
        link:
          viewer.role === "filmmaker" || viewer.role === "admin"
            ? { href: `/studio/artists/${artist.id}`, label: "View profile" }
            : viewer.artistId === artist.id
              ? { href: "/artist/profile", label: "Your profile" }
              : undefined,
      });
    } else if (p.kind === "audition") {
      const call = getCall(p.refId);
      if (!call) continue;
      const { character: c, project, org } = call;
      const fit =
        viewerArtist && c.minorRole === viewerArtist.isMinor && (!c.gender || c.gender === "any" || c.gender === viewerArtist.gender)
          ? matchArtist(c, viewerArtist).score
          : undefined;
      cards.push({
        ...base,
        title: c.name,
        titleKn: project.titleKn,
        label: `${project.title} · ${PROJECT_TYPE_LABEL[project.type]}`,
        badge: "Casting call",
        verified: org.verified,
        art: { from: "#0e0d0c", to: project.posterTone, glow: "#C8A06A", motif: "slate" },
        initials: initialsOf(project.title),
        description: c.description,
        facts: [
          { label: "House", value: org.name },
          { label: "Age", value: c.ageMin && c.ageMax ? `${c.ageMin} to ${c.ageMax}` : "Any" },
          { label: "Shoot", value: `${c.shootCity} · ${c.shootDates ?? ""}`.trim() },
          { label: "Apply by", value: formatDate(c.deadline) },
        ],
        link:
          viewer.role === "artist"
            ? { href: `/artist/calls/${c.id}`, label: c.minorRole && !viewerArtist?.isMinor ? "View role" : "View & apply" }
            : viewer.orgId === org.id
              ? { href: `/studio/projects/${project.id}`, label: "Open project" }
              : undefined,
        fit,
      });
    } else {
      const project = getProject(p.refId);
      const org = project && getOrg(project.orgId);
      if (!project || !org) continue;
      cards.push({
        ...base,
        title: project.title,
        titleKn: project.titleKn,
        label: `${PROJECT_TYPE_LABEL[project.type]} · ${project.genre}`,
        badge: "Poster release",
        verified: org.verified,
        art: { from: "#0b0a09", to: project.posterTone, glow: "#C8A06A", motif: "poster" },
        initials: initialsOf(project.title),
        description: project.description,
        facts: [
          { label: "House", value: org.name },
          { label: "Director", value: project.director },
          { label: "Language", value: project.language },
          ...(project.shootStart ? [{ label: "Shoot", value: `${formatDate(project.shootStart)} onwards` }] : []),
        ],
        link: viewer.orgId === org.id ? { href: `/studio/projects/${project.id}`, label: "Open project" } : undefined,
      });
    }
  }
  return cards;
}
