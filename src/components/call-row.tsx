import Link from "next/link";
import { toggleSave } from "@/app/actions";
import { PROJECT_TYPE_LABEL, daysLeft } from "@/lib/format";
import type { CastingCall } from "@/lib/types";
import { Icon } from "./icons";
import { MatchPill, Poster } from "./ui";

export function CallRow({ call, score, saved }: { call: CastingCall; score?: number; saved: boolean }) {
  const { character: c, project: p, org } = call;
  return (
    <div className="flex items-stretch overflow-hidden rounded-2xl border border-line bg-card shadow-card">
      <Link href={`/artist/calls/${c.id}`} className="flex min-w-0 flex-1">
        <Poster project={p} small className="w-24 shrink-0" />
        <span className="min-w-0 flex-1 px-3.5 py-3">
          <span className="block font-semibold leading-snug">{c.name}</span>
          <span className="block text-sm text-[#33365f]">{p.title} · {PROJECT_TYPE_LABEL[p.type]}</span>
          <span className="block text-sm text-muted">{org.name}, {c.shootCity ?? p.locations[0]}</span>
          <span className="mt-1.5 flex items-center gap-3">
            {score != null && <MatchPill score={score} />}
            <span className="text-sm text-muted">{daysLeft(c.deadline)}</span>
          </span>
        </span>
      </Link>
      <form action={toggleSave} className="flex">
        <input type="hidden" name="characterId" value={c.id} />
        <button aria-pressed={saved} aria-label={`Save ${c.name}`} className={`flex w-12 items-start justify-center pt-3.5 ${saved ? "text-brand" : "text-muted hover:text-brand"}`}>
          <Icon name="bookmark" fill={saved} />
        </button>
      </form>
    </div>
  );
}
