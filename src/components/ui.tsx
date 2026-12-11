import Link from "next/link";
import type { MatchResult, RequirementResult } from "@/lib/matching";
import type { Project } from "@/lib/types";

export function Poster({ project, className = "", small = false }: { project: Project; className?: string; small?: boolean }) {
  return (
    <div className={`relative flex flex-col justify-end overflow-hidden text-white ${small ? "p-2" : "p-4"} ${className}`} style={{ background: project.posterTone }}>
      <span className="pointer-events-none absolute inset-1.5 border border-gold/40" />
      {project.titleKn && <span className={`relative font-bold leading-snug ${small ? "text-sm" : "text-2xl"}`}>{project.titleKn}</span>}
      {!small && <span className="relative font-display text-lg font-bold uppercase tracking-widest">{project.title}</span>}
    </div>
  );
}

export function Avatar({ name, tone = "#2B2D3A", size = 44 }: { name: string; tone?: string; size?: number }) {
  const initials = name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("");
  return (
    <span className="inline-flex shrink-0 items-center justify-center rounded-full font-display font-bold text-gold" style={{ width: size, height: size, background: tone, fontSize: size * 0.36 }} aria-hidden>
      {initials}
    </span>
  );
}

export function MatchPill({ score }: { score: number }) {
  return <span className="rounded bg-coral px-2 py-0.5 font-display text-sm font-bold text-white">{score}% fit</span>;
}

function Mark({ r }: { r: RequirementResult }) {
  const ok = r.outcome === "match";
  return (
    <span className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white ${ok ? "bg-coral" : r.outcome === "partial" ? "bg-gold" : "bg-[#b5afa8]"}`} aria-label={ok ? "Matches" : r.outcome === "partial" ? "Close" : "Does not match"}>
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
          <span key={r.key} className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs ${r.outcome === "match" ? "bg-[#fff0ee] text-[#8a2a22]" : "border border-dashed border-[#b5afa8] text-muted"}`} title={r.detail}>
            <Mark r={r} />
            {r.outcome === "match" ? r.label : `${r.label}: ${r.detail}`}
            {r.important && r.outcome !== "match" && <strong className="text-coral"> (important)</strong>}
          </span>
        ))}
      </div>
    );
  }
  return (
    <ul className="space-y-2">
      {match.results.map((r) => (
        <li key={r.key} className="flex items-start gap-2 text-sm">
          <Mark r={r} />
          <span>
            <span className={r.outcome === "match" ? "" : "text-muted"}>{r.label}</span>
            <span className="text-muted"> · {r.detail}</span>
            {r.important && r.outcome !== "match" && <span className="font-medium text-coral"> · marked important</span>}
          </span>
        </li>
      ))}
    </ul>
  );
}

export function SectionTitle({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="mb-2 flex items-baseline justify-between">
      <h2 className="font-display text-lg font-bold uppercase tracking-wider text-muted">{children}</h2>
      {action}
    </div>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="rounded border border-dashed border-line bg-card p-4 text-sm text-muted">{children}</p>;
}

export function PrimaryLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="inline-flex h-11 items-center justify-center rounded bg-coral px-5 font-medium text-white hover:brightness-110">
      {children}
    </Link>
  );
}

export const btn = "inline-flex h-11 items-center justify-center rounded px-4 text-sm font-medium";
export const btnPrimary = `${btn} bg-coral text-white hover:brightness-110`;
export const btnGhost = `${btn} border border-line bg-card hover:bg-paper`;
export const input = "h-11 w-full rounded border border-line bg-card px-3 text-sm outline-none focus:border-bronze";
export const label = "mb-1 block text-xs font-medium uppercase tracking-wide text-muted";
