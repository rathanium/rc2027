import Link from "next/link";
import { CallRow } from "@/components/call-row";
import { Empty } from "@/components/ui";
import { STATUS_LABEL, formatDate } from "@/lib/format";
import { requireUser } from "@/lib/session";
import { applicationsForArtist, getCall, savedIds } from "@/lib/store";
import type { ApplicationStatus } from "@/lib/types";

const STEPS: { name: string; reached: ApplicationStatus[] }[] = [
  { name: "Applied", reached: ["applied", "viewed", "shortlisted", "invited", "audition", "selected", "not_selected"] },
  { name: "Viewed", reached: ["viewed", "shortlisted", "invited", "audition", "selected", "not_selected"] },
  { name: "Shortlist", reached: ["shortlisted", "invited", "audition", "selected"] },
  { name: "Audition", reached: ["invited", "audition", "selected"] },
  { name: "Result", reached: ["selected", "not_selected"] },
];

export default async function Auditions({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab = "applied" } = await searchParams;
  const user = await requireUser("artist");
  const apps = applicationsForArtist(user.artistId!);
  const invited = apps.filter((a) => a.status === "invited");
  const saved = savedIds(user.id).map(getCall).filter((c) => !!c);
  const tabs = [
    ["applied", `Applied (${apps.length})`],
    ["invited", `Invited (${invited.length})`],
    ["saved", `Saved (${saved.length})`],
  ];
  const list = tab === "invited" ? invited : apps;

  return (
    <div>
      <nav className="grid grid-cols-3 bg-charcoal">
        {tabs.map(([k, name]) => (
          <Link key={k} href={`/artist/auditions?tab=${k}`} className={`py-3 text-center font-display text-sm font-semibold uppercase tracking-wider ${tab === k ? "text-gold shadow-[inset_0_-3px_0_#c8a06a]" : "text-[#8f8a84]"}`}>
            {name}
          </Link>
        ))}
      </nav>

      {tab === "saved" ? (
        saved.length ? saved.map((c) => <CallRow key={c.character.id} call={c} saved />) : <div className="p-4"><Empty>Nothing saved yet. Tap the bookmark on a role to keep it here.</Empty></div>
      ) : list.length ? (
        <ul>
          {list.map((a) => {
            const call = getCall(a.characterId);
            if (!call) return null;
            const rejected = a.status === "not_selected";
            return (
              <li key={a.id} className="border-b border-line bg-card px-4 py-4">
                <Link href={`/artist/calls/${a.characterId}`} className="block space-y-2">
                  <div className="flex justify-between gap-3">
                    <div>
                      <p className="font-display text-xl font-bold uppercase leading-tight">{call.character.name}</p>
                      <p className="text-sm text-muted">{call.project.title} · {call.org.name}</p>
                    </div>
                    <span className={`h-fit rounded px-2 py-0.5 font-display text-sm font-bold uppercase text-white ${rejected ? "bg-[#8f8a84]" : "bg-coral"}`}>{STATUS_LABEL[a.status]}{a.round > 0 ? ` ${a.round}` : ""}</span>
                  </div>
                  <ol className="grid grid-cols-5 gap-1" aria-label="Progress">
                    {STEPS.map((s) => {
                      const on = s.reached.includes(a.status);
                      return (
                        <li key={s.name}>
                          <span className={`block h-1 ${on ? (rejected && s.name === "Result" ? "bg-[#b5afa8]" : "bg-coral") : "bg-line"}`} />
                          <span className={`text-[10px] ${on ? "" : "text-muted"}`}>{s.name}</span>
                        </li>
                      );
                    })}
                  </ol>
                  <p className="text-xs text-muted">
                    Applied {formatDate(a.createdAt)} · updated {formatDate(a.updatedAt)} · {a.matchSnapshot}% fit
                    {rejected && ". Not selected this time; your profile stays visible to this house."}
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="p-4"><Empty>{tab === "invited" ? "No invitations yet. Houses can invite you after viewing your profile." : "You have not applied to any roles yet."}</Empty></div>
      )}
    </div>
  );
}
