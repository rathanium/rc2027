import Link from "next/link";
import { useId } from "react";
import { BRAND } from "@/lib/brand";
import type { MatchResult, RequirementResult } from "@/lib/matching";
import type { ArtistProfile, Project } from "@/lib/types";
import { ArtistPhoto, ClapperScene, publicPhoto } from "./art";
import { Icon, type IconName } from "./icons";

export function Logo({ href, light = false, size = "md" }: { href?: string; light?: boolean; size?: "md" | "lg" }) {
  const id = `logo${useId().replace(/\W/g, "")}`;
  const px = size === "lg" ? 34 : 26;
  const body = (
    <>
      <svg width={px} height={px} viewBox="0 0 32 32" aria-hidden>
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#0b4dff" /><stop offset=".55" stopColor="#7a4dff" /><stop offset="1" stopColor="#e052d8" /></linearGradient>
        </defs>
        <path d="M6 5.5C6 3.4 8.2 2.2 10 3.2l17 10.3c1.8 1.1 1.8 3.9 0 5L10 28.8c-1.8 1-4-.2-4-2.3z" fill={`url(#${id})`} />
        <path d="M11.5 11.3v9.4l7.7-4.7z" fill="#fff" />
      </svg>
      <span className={`font-bold tracking-tight ${size === "lg" ? "text-2xl" : "text-xl"} ${light ? "text-white" : "text-ink"}`}>{BRAND}</span>
    </>
  );
  return href ? <Link href={href} className="inline-flex items-center gap-2">{body}</Link> : <span className="inline-flex items-center gap-2">{body}</span>;
}

/** Project artwork: the poster colour and Kannada title until real posters are uploaded. */
export function Poster({ project, className = "", small = false }: { project: Project; className?: string; small?: boolean }) {
  return (
    <div className={`relative flex flex-col justify-end overflow-hidden text-white ${small ? "p-2.5" : "p-4"} ${className}`}>
      <ClapperScene project={project} board={false} />
      <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
      {project.titleKn && <span className={`relative font-bold leading-snug ${small ? "text-sm" : "text-xl"}`}>{project.titleKn}</span>}
      {!small && <span className="relative text-sm font-medium text-white/85">{project.title}</span>}
    </div>
  );
}

export function ArtistAvatar({ artist, size = 40, className = "" }: { artist: ArtistProfile; size?: number; className?: string }) {
  return (
    <span className={`inline-block shrink-0 overflow-hidden rounded-full ${className}`} style={{ width: size, height: size }}>
      <ArtistPhoto artist={artist} url={publicPhoto(artist)} className="h-full w-full" />
    </span>
  );
}

/** Initials, for production houses and staff. */
export function Avatar({ name, size = 44 }: { name: string; size?: number }) {
  const initials = name.split(" ").map((w) => w[0]).slice(0, 2).join("");
  return (
    <span className="inline-flex shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand to-violet font-bold text-white" style={{ width: size, height: size, fontSize: size * 0.36 }} aria-hidden>
      {initials}
    </span>
  );
}

export function Verified({ size = 18, label = "Verified" }: { size?: number; label?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" role="img" aria-label={label} className="inline-block shrink-0">
      <path d="M12 1.5l2.7 2.2 3.5-.3 1 3.3 2.9 1.9-1.2 3.4 1.2 3.3-2.9 2-1 3.3-3.5-.3L12 22.5l-2.7-2.2-3.5.3-1-3.3-2.9-2 1.2-3.3L1.9 8.6l2.9-1.9 1-3.3 3.5.3z" fill="#1d7bff" />
      <path d="M7.8 12.3l2.9 2.9 5.5-6" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function MatchPill({ score }: { score: number }) {
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap text-sm font-semibold">
      <Icon name="star" size={14} fill className="text-star" />
      {score}% fit
    </span>
  );
}

function Mark({ r }: { r: RequirementResult }) {
  const ok = r.outcome === "match";
  return (
    <span role="img" className={`mt-0.5 inline-flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${ok ? "bg-brand text-white" : r.outcome === "partial" ? "bg-star text-ink" : "bg-line text-muted"}`} aria-label={ok ? "Matches" : r.outcome === "partial" ? "Close" : "Does not match"}>
      {ok ? "✓" : r.outcome === "partial" ? "~" : "×"}
    </span>
  );
}

/** Matched and unmatched requirements, with the reason for each. */
export function MatchBreakdown({ match, compact = false }: { match: MatchResult; compact?: boolean }) {
  if (compact) {
    return (
      <div className="flex flex-wrap gap-1.5">
        {match.results.map((r) => (
          <span key={r.key} className={`inline-flex items-start gap-1.5 rounded-xl px-2 py-1 text-xs ${r.outcome === "match" ? "bg-tint" : "border border-dashed border-[#b9bde0] text-muted"}`} title={r.detail}>
            <Mark r={r} />
            <span className="py-0.5">
              {r.outcome === "match" ? r.label : `${r.label}: ${r.detail}`}
              {r.important && r.outcome !== "match" && <strong className="text-danger"> (important)</strong>}
            </span>
          </span>
        ))}
      </div>
    );
  }
  return (
    <ul className="space-y-2.5">
      {match.results.map((r) => (
        <li key={r.key} className="flex items-start gap-2.5 text-[15px]">
          <Mark r={r} />
          <span>
            {r.label}
            <span className="text-muted"> · {r.detail}</span>
            {r.important && r.outcome !== "match" && <span className="font-medium text-danger"> · marked important</span>}
          </span>
        </li>
      ))}
    </ul>
  );
}

export function SectionTitle({ children, href, linkText = "See all" }: { children: React.ReactNode; href?: string; linkText?: string }) {
  return (
    <div className="mb-3 flex items-baseline justify-between gap-3">
      <h2 className="text-lg font-bold">{children}</h2>
      {href && <Link href={href} className="inline-flex items-center gap-1 whitespace-nowrap text-sm font-semibold text-brand hover:underline">{linkText} <span aria-hidden>→</span></Link>}
    </div>
  );
}

/** Page heading: back arrow and centred title on phones, a large title on wide screens. */
export function PageHead({ title, back, action, sub }: { title: React.ReactNode; back?: string; action?: React.ReactNode; sub?: React.ReactNode }) {
  return (
    <header className="mb-5">
      <div className="grid min-h-11 grid-cols-[2.75rem_1fr_auto] items-center gap-1 md:flex md:gap-3">
        {back ? <Link href={back} aria-label="Back" className="-ml-2 flex h-11 w-11 items-center justify-center rounded-full hover:bg-tint"><Icon name="back" /></Link> : <span className="md:hidden" />}
        <h1 className="text-center text-xl font-bold leading-tight md:flex-1 md:text-left md:text-3xl">{title}</h1>
        <div className="flex min-w-11 justify-end">{action}</div>
      </div>
      {sub && <p className="mt-1 text-center text-sm text-muted md:text-left">{sub}</p>}
    </header>
  );
}

/** One of the three facts under a profile or casting call. */
export function Fact({ icon, children, note }: { icon: IconName; children: React.ReactNode; note?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-1 px-2 text-center">
      <Icon name={icon} size={20} className="text-brand" />
      <span className="text-[15px] font-semibold leading-tight">{children}</span>
      {note && <span className="text-xs leading-tight text-muted">{note}</span>}
    </div>
  );
}

export function Stat({ icon, value, label: text, tone, href }: { icon: IconName; value: number; label: string; tone: "peach" | "sky" | "lilac" | "tint"; href?: string }) {
  const bg = { peach: "bg-peach", sky: "bg-sky", lilac: "bg-lilac", tint: "bg-tint" }[tone];
  const fg = { peach: "text-[#e07a00]", sky: "text-brand", lilac: "text-violet", tint: "text-brand" }[tone];
  const cls = `flex flex-col items-center gap-0.5 rounded-2xl px-2 py-4 text-center ${bg}`;
  const body = (
    <>
      <Icon name={icon} fill={icon === "star"} className={fg} />
      <span className="mt-1 text-2xl font-bold leading-none tabular-nums">{value}</span>
      <span className="text-xs leading-tight text-[#44476e]">{text}</span>
    </>
  );
  return href ? <Link href={href} className={`${cls} transition-transform hover:-translate-y-0.5`}>{body}</Link> : <div className={cls}>{body}</div>;
}

export function Notice({ children, tone = "ok" }: { children: React.ReactNode; tone?: "ok" | "error" }) {
  return <p role={tone === "ok" ? "status" : "alert"} className={`rounded-2xl p-3.5 text-sm ${tone === "ok" ? "bg-[#e3f8ec] text-[#0a5c30]" : "bg-danger-soft text-danger"}`}>{children}</p>;
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="rounded-2xl border border-dashed border-[#c3c8ec] bg-tint p-5 text-sm text-muted">{children}</p>;
}

export function PrimaryLink({ href, children }: { href: string; children: React.ReactNode }) {
  return <Link href={href} className={btnPrimary}>{children}</Link>;
}

export const btn = "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-5 text-[15px] font-semibold transition active:scale-[0.98] disabled:opacity-60";
export const btnPrimary = `${btn} bg-brand text-white hover:bg-brand-dark`;
export const btnOutline = `${btn} border-[1.5px] border-brand bg-card text-brand hover:bg-tint`;
export const btnGhost = `${btn} bg-tint text-ink hover:bg-line`;
export const btnSmall = "inline-flex h-10 items-center justify-center rounded-full px-4 text-sm font-semibold transition active:scale-[0.98]";
export const card = "rounded-2xl border border-line bg-card shadow-card";
export const input = "h-12 w-full rounded-2xl border border-line bg-tint px-4 text-[15px] outline-none placeholder:text-muted focus:border-brand focus:bg-card";
export const label = "mb-1.5 block text-sm font-semibold";
export const check = "h-5 w-5 shrink-0 accent-brand";
