import Link from "next/link";
import { toggleSave } from "@/app/actions";
import { PROJECT_TYPE_LABEL, daysLeft } from "@/lib/format";
import type { CastingCall } from "@/lib/types";
import { MatchPill, Poster } from "./ui";

export function CallRow({ call, score, saved }: { call: CastingCall; score?: number; saved: boolean }) {
  const { character: c, project: p, org } = call;
  return (
    <div className="flex items-stretch border-b border-line bg-card">
      <Link href={`/artist/calls/${c.id}`} className="w-24 shrink-0">
        <Poster project={p} small className="h-full min-h-28" />
      </Link>
      <Link href={`/artist/calls/${c.id}`} className="min-w-0 flex-1 px-3 py-3">
        <p className="font-display text-xl font-bold uppercase leading-tight">{c.name}</p>
        <p className="font-display text-sm font-medium uppercase text-[#3a3a3a]">
          {p.title} | {PROJECT_TYPE_LABEL[p.type]}
        </p>
        <p className="mt-0.5 text-xs text-muted">
          {org.name} · {c.shootCity ?? p.locations[0]}
        </p>
        <p className="mt-2 flex items-center gap-2">
          {score != null && <MatchPill score={score} />}
          <span className="text-xs text-muted">{daysLeft(c.deadline)}</span>
        </p>
      </Link>
      <form action={toggleSave} className="flex">
        <input type="hidden" name="characterId" value={c.id} />
        <button aria-label={saved ? "Remove from saved" : "Save"} className="flex w-14 items-center justify-center">
          <svg width="22" height="22" viewBox="0 0 24 24" fill={saved ? "#ef5b52" : "none"} stroke="#ef5b52" strokeWidth="1.8" aria-hidden>
            <path d="M6 3h12v18l-6-4-6 4z" />
          </svg>
        </button>
      </form>
    </div>
  );
}
