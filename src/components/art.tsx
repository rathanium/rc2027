// Drawn placeholder art, used wherever a real photo, poster or video has not been uploaded.
import { useId } from "react";
import type { ArtistProfile, Project } from "@/lib/types";

// Gradient ids must be unique per drawing: a hidden copy would otherwise blank the visible one.
const useSvgId = () => useId().replace(/\W/g, "");

const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

/** Film crew at sunset, for the big headers. */
export function SunsetScene({ className = "", wide = false }: { className?: string; wide?: boolean }) {
  const id = useSvgId();
  return (
    <svg className={`absolute inset-0 h-full w-full ${className}`} viewBox={wide ? "0 140 400 125" : "0 0 400 420"} preserveAspectRatio={wide ? "xMaxYMin slice" : "xMaxYMax slice"} aria-hidden>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#dfe5ff" />
          <stop offset=".22" stopColor="#a9b2e8" />
          <stop offset=".45" stopColor="#6f679f" />
          <stop offset=".62" stopColor="#c98a78" />
          <stop offset=".74" stopColor="#f0ac6c" />
          <stop offset="1" stopColor="#2a2038" />
        </linearGradient>
        <radialGradient id={`${id}-sun`} cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#fff1c9" />
          <stop offset=".18" stopColor="#ffd38a" stopOpacity=".95" />
          <stop offset="1" stopColor="#ff9d5c" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-left`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#17143a" stopOpacity=".72" />
          <stop offset=".75" stopColor="#17143a" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="400" height="420" fill={`url(#${id}-sky)`} />
      <circle cx="296" cy="282" r="150" fill={`url(#${id}-sun)`} />
      <path d="M0 262h22v-34h26v18h20v-44h30v52h24v-24h28v36h22v-20h26v28h40v-14h26v18h34v-26h22v20h30v-34h24v24h26v-14h20v170H0z" fill="#4b3b5f" opacity=".5" />
      <path d="M0 296h34v-22h30v26h40v-16h30v22h60v-12h40v14h60v-10h40v12h66v110H0z" fill="#2c2342" opacity=".8" />
      <rect y="318" width="400" height="102" fill="#191430" />
      <g fill="#0e0b1f" stroke="#0e0b1f" strokeLinecap="round" strokeLinejoin="round">
        {/* camera on a tripod */}
        <path d="M262 236 224 392M262 236l6 158M262 236l44 154" strokeWidth="6" fill="none" />
        <path d="M242 322h46" strokeWidth="3" fill="none" />
        <rect x="248" y="222" width="30" height="16" rx="3" />
        <rect x="228" y="176" width="70" height="46" rx="5" />
        <path d="M228 186l-30-12v44l30-10z" />
        <path d="M198 170l-12-6v62l12-6z" />
        <rect x="240" y="152" width="44" height="22" rx="10" />
        <path d="M246 176v-8M278 176v-8" strokeWidth="5" />
        <rect x="298" y="184" width="18" height="16" rx="3" />
        <path d="M284 226l36 18" strokeWidth="4" fill="none" />
        {/* operator */}
        <circle cx="343" cy="180" r="17" />
        <path d="M326 177c-4-18 8-27 21-25 14 1 19 12 15 25z" />
        <path d="M322 222c4-15 14-20 26-20 18 0 28 12 30 34l4 74-8 104h-22l-6-88-10 88h-22l8-108z" />
        <path d="M330 220l-20 22 6 6" strokeWidth="13" fill="none" />
        {/* assistant, further back */}
        <g opacity=".72" transform="translate(150 214) scale(.62)">
          <circle cx="22" cy="14" r="13" />
          <path d="M4 48c2-14 10-19 19-19s17 5 19 19l3 58-6 80H26l-3-66-4 66H6L0 106z" />
        </g>
      </g>
      <rect width="400" height="420" fill={`url(#${id}-left)`} />
    </svg>
  );
}

const BOKEH = [[40, 60, 22], [92, 28, 12], [330, 46, 26], [372, 104, 15], [286, 22, 10], [22, 140, 14], [356, 172, 20], [64, 196, 16], [212, 18, 9], [150, 48, 7]];

/** A clapperboard on a lit set, tinted by the project's own colour. */
export function ClapperScene({ project, className = "", board = true }: { project: Pick<Project, "id" | "posterTone">; className?: string; board?: boolean }) {
  const id = useSvgId();
  return (
    <svg className={`absolute inset-0 h-full w-full ${className}`} viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#140f1f" />
          <stop offset=".55" stopColor={project.posterTone} />
          <stop offset="1" stopColor="#7a4120" />
        </linearGradient>
        <radialGradient id={`${id}-glow`} cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#ffbe73" stopOpacity=".85" />
          <stop offset="1" stopColor="#ff8a3c" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="400" height="240" fill={`url(#${id}-bg)`} />
      <circle cx="350" cy="70" r="150" fill={`url(#${id}-glow)`} />
      <circle cx="40" cy="170" r="110" fill={`url(#${id}-glow)`} opacity=".45" />
      {BOKEH.map(([x, y, r]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="#ffc785" opacity={0.12 + (r % 5) * 0.05} />)}
      {board && (
        <g transform="translate(128 62)">
          <g transform="rotate(-14 4 40)">
            <rect x="0" y="16" width="168" height="26" rx="4" fill="#f5f3ee" />
            {[10, 52, 94, 136].map((x) => <path key={x} d={`M${x} 42l14-26h20l-14 26z`} fill="#15131b" />)}
          </g>
          <rect x="0" y="44" width="168" height="26" rx="3" fill="#f5f3ee" />
          {[10, 52, 94, 136].map((x) => <path key={x} d={`M${x} 44l14 26h20l-14-26z`} fill="#15131b" />)}
          <rect x="0" y="68" width="168" height="112" rx="4" fill="#1b1922" />
          <g stroke="#fff" strokeOpacity=".28" strokeWidth="1.5" fill="none">
            <path d="M10 100h148M10 132h148M60 100v32M110 100v32" />
          </g>
          <circle cx="10" cy="54" r="4" fill="#8f8b99" />
        </g>
      )}
    </svg>
  );
}

const TONES = [
  ["#ffe1d2", "#f3a88b", "#8b3f45"],
  ["#dbe6ff", "#9db6f5", "#2f3f86"],
  ["#eadcff", "#bd9df2", "#53308f"],
  ["#d6f1ec", "#8fcfc2", "#1f5a5c"],
  ["#ffe9c9", "#f0bd74", "#7d4a1e"],
  ["#ffdce6", "#f09ab5", "#7f2d55"],
];

/** An artist's photo, or a soft portrait silhouette until they upload one. */
export function ArtistPhoto({ artist, url, className = "", eager = false }: { artist: Pick<ArtistProfile, "id" | "displayName" | "appearanceTags">; url?: string; className?: string; eager?: boolean }) {
  const id = useSvgId();
  // eslint-disable-next-line @next/next/no-img-element
  if (url) return <img src={url} alt={artist.displayName} loading={eager ? "eager" : "lazy"} className={`object-cover object-[50%_18%] ${className}`} />;
  const [light, mid, deep] = TONES[hash(artist.id) % TONES.length];
  
  const hair = artist.appearanceTags.includes("long hair") ? "long" : artist.appearanceTags.includes("curly hair") ? "curly" : "short";
  return (
    <svg className={className} viewBox="0 0 120 130" preserveAspectRatio="xMidYMid slice" role="img" aria-label={`${artist.displayName}, no photo yet`}>
      <defs>
        <linearGradient id={`${id}-b`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={light} /><stop offset="1" stopColor={mid} /></linearGradient>
        <linearGradient id={`${id}-f`} x1="1" y1="0" x2="0" y2="1"><stop offset="0" stopColor={deep} stopOpacity=".72" /><stop offset="1" stopColor={deep} /></linearGradient>
      </defs>
      <rect width="120" height="130" fill={`url(#${id}-b)`} />
      <circle cx="92" cy="26" r="40" fill="#fff" opacity=".28" />
      <g fill={`url(#${id}-f)`}>
        {hair === "long" && <path d="M60 22c-20 0-28 15-28 33 0 22-7 32-5 49h66c2-17-5-27-5-49 0-18-8-33-28-33z" opacity=".8" />}
        {hair === "curly" && <path d="M60 19c-7-3-14 0-17 5-7 1-11 8-9 15-4 6-1 13 4 16h44c5-3 8-10 4-16 2-7-2-14-9-15-3-5-10-8-17-5z" opacity=".85" />}
        <path d="M60 27c-13 0-21 10-21 24 0 12 5 21 12 26v9c-19 4-33 14-37 44h92c-4-30-18-40-37-44v-9c7-5 12-14 12-26 0-14-8-24-21-24z" />
      </g>
    </svg>
  );
}

export const publicPhoto = (a: Pick<ArtistProfile, "media">) => a.media.find((m) => m.kind === "photo" && !m.private && m.url)?.url;

/** A stage performer in coloured light, for video tiles. */
export function StageArt({ seed, className = "" }: { seed: string; className?: string }) {
  const [a, b, c] = [["#2b1a55", "#8d63e8", "#d8b8ff"], ["#141d3d", "#4b6bb8", "#ffc08a"], ["#331437", "#b04f93", "#ffc4d8"]][hash(seed) % 3];
  const id = useSvgId();
  return (
    <svg className={`absolute inset-0 h-full w-full ${className}`} viewBox="0 0 160 110" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs><radialGradient id={id} cx=".62" cy=".35" r=".8"><stop offset="0" stopColor={c} /><stop offset=".35" stopColor={b} /><stop offset="1" stopColor={a} /></radialGradient></defs>
      <rect width="160" height="110" fill={`url(#${id})`} />
      <path d="M96 0 66 110h84L108 0z" fill="#fff" opacity=".12" />
      <g fill="none" stroke={a} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M104 41 82 31 66 38M106 41l22-9 8-15" strokeWidth="5" />
      </g>
      <g fill={a}>
        <circle cx="105" cy="27" r="7.5" />
        <path d="M98 37h14l1 22c8 12 15 26 17 41H80c3-15 10-29 17-41z" />
        <rect y="98" width="160" height="12" />
      </g>
    </svg>
  );
}
