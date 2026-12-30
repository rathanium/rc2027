import Link from "next/link";
import { CallRow } from "@/components/call-row";
import { Empty, PageHead, Poster } from "@/components/ui";
import { STATUS_LABEL, formatDate } from "@/lib/format";
import { requireUser } from "@/lib/session";
import { applicationsForArtist, getCall, savedIds } from "@/lib/store";
import { stepsReached } from "./steps";

export const metadata = { title: "Auditions" };

export default async function Auditions({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab = "applied" } = await searchParams;
  const user = await requireUser("artist");
  const apps = applicationsForArtist(user.artistId!);
  const invited = apps.filter((a) => a.status === "invited");
  const saved = savedIds(user.id).map(getCall).filter((c) => !!c);
  const tabs = [
    ["applied", "Applied", apps.length],
    ["invited", "Invited", invited.length],
    ["saved", "Saved", saved.length],
  ] as const;
  const list = tab === "invited" ? invited : apps;

  return (
    <div className="rc-rise px-4 pt-3">
      <PageHead title="Auditions" />
      <nav aria-label="Auditions" className="mb-4 grid grid-cols-3 rounded-full bg-tint p-1">
        {tabs.map(([k, name, n]) => (
          <Link key={k} href={`/artist/auditions?tab=${k}`} aria-current={tab === k ? "page" : undefined} className={`flex h-11 items-center justify-center gap-1.5 rounded-full text-[15px] font-semibold ${tab === k ? "bg-card text-brand shadow-card" : "text-[#44476e]"}`}>
            {name} <span className="font-medium opacity-75">{n}</span>
          </Link>
        ))}
      </nav>

      {tab === "saved" ? (
        saved.length ? <div className="space-y-2.5">{saved.map((c) => <CallRow key={c.character.id} call={c} saved />)}</div> : <Empty>Nothing saved yet. Tap the bookmark on a role to keep it here.</Empty>
      ) : list.length ? (
        <ul className="space-y-3">
          {list.map((a) => {
            const call = getCall(a.characterId);
            if (!call) return null;
            const steps = stepsReached(a.status);
            const over = a.status === "not_selected" || a.status === "withdrawn";
            return (
              <li key={a.id}>
                <Link href={`/artist/auditions/${a.id}`} className="block rounded-2xl border border-line bg-card p-3.5 shadow-card hover:border-[#c3c8ec]">
                  <span className="flex gap-3">
                    <Poster project={call.project} small className="h-16 w-14 shrink-0 rounded-xl [&>span]:hidden" />
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold leading-snug">{call.character.name}</span>
                      <span className="block text-sm text-muted">{call.project.title} · {call.org.name}</span>
                    </span>
                    <span className={`h-fit whitespace-nowrap rounded-full px-3 py-1 text-sm font-semibold ${over ? "bg-tint text-muted" : a.status === "selected" ? "bg-[#e3f8ec] text-[#0a5c30]" : "bg-sky text-brand-dark"}`}>{STATUS_LABEL[a.status]}{a.status === "audition" && a.round > 0 ? ` ${a.round}` : ""}</span>
                  </span>
                  <span className="mt-3.5 grid grid-cols-5 gap-1.5" aria-hidden>
                    {steps.map((s) => <span key={s.name} className={`h-1.5 rounded-full ${s.done ? (over ? "bg-[#b4b8da]" : "bg-brand") : "bg-line"}`} />)}
                  </span>
                  <span className="mt-2 block text-sm text-muted">Applied {formatDate(a.createdAt)} · {a.matchSnapshot}% fit</span>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <Empty>{tab === "invited" ? "No invitations yet. Houses can invite you after viewing your profile." : "You have not applied to any roles yet."}</Empty>
      )}
    </div>
  );
}
