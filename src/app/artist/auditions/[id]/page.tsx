import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/icons";
import { PageHead, Poster, btnGhost } from "@/components/ui";
import { PROJECT_TYPE_LABEL, STATUS_LABEL, formatDate, formatDateTime } from "@/lib/format";
import { requireUser } from "@/lib/session";
import { getApplication, getArtist, getCall } from "@/lib/store";
import { stepsReached } from "../steps";

export const metadata = { title: "Your application" };

const COLOURS = ["#0b4dff", "#7a4dff", "#ff8a3c", "#0fae53", "#ffb020", "#3aa8ff", "#f0295a"];
// Fixed positions (percent across, pixels down, tilt) so the server and browser draw the same burst.
const CONFETTI = [[6, 58, 20], [11, 24, -30], [15, 92, 45], [20, 48, 10], [24, 12, 60], [27, 78, -20], [31, 34, 35], [35, 104, 15], [64, 16, -40], [68, 88, 25], [71, 44, 70], [75, 10, 5], [78, 70, -35], [82, 30, 50], [86, 98, -10], [90, 54, 30], [94, 20, -55], [39, 4, 12], [61, 112, -25]];

export default async function ApplicationPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ sent?: string }> }) {
  const { id } = await params;
  const { sent } = await searchParams;
  const user = await requireUser("artist");
  const app = getApplication(id);
  const call = app && getCall(app.characterId);
  if (!app || !call || app.artistId !== user.artistId) notFound();
  const { character: c, project: p, org } = call;
  const steps = stepsReached(app.status);
  const current = steps.findLastIndex((s) => s.done);
  const over = app.status === "not_selected" || app.status === "withdrawn";
  const shared = getArtist(app.artistId)!.media.filter((m) => app.mediaIds.includes(m.id));

  return (
    <div className="px-4 pt-3">
      {sent ? (
        <section className="relative pt-8 text-center">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-36" aria-hidden>
            {CONFETTI.map(([x, y, r], i) => (
              <span key={x} className="rc-confetti absolute rounded-[2px]" style={{ left: `${x}%`, top: y, width: i % 3 ? 7 : 5, height: i % 2 ? 11 : 6, background: COLOURS[i % COLOURS.length], "--r": `${r}deg`, "--fx": `${(50 - x) * 3}px`, "--fy": `${70 - y}px` } as React.CSSProperties} />
            ))}
          </div>
          <span className="rc-check relative mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-b from-[#1cc868] to-[#0a9a47] text-white shadow-[0_10px_30px_rgb(15_174_83/0.35)]"><Icon name="check" size={52} stroke={2.6} /></span>
          <h1 className="mt-7 text-2xl font-bold">Application submitted!</h1>
          <p className="mx-auto mt-2 max-w-72 text-[#33365f]">You’ll be notified if you’re shortlisted for {c.name.split(",")[0]} in {p.title}.</p>
          <Link href="/artist/auditions" className={`${btnGhost} mt-6 w-full`}>View all applications</Link>
        </section>
      ) : (
        <PageHead title="Your application" back="/artist/auditions" />
      )}

      <Link href={`/artist/calls/${c.id}`} className="mt-5 flex items-center gap-3.5 rounded-2xl border border-line bg-card p-3 shadow-card">
        <Poster project={p} small className="h-20 w-16 shrink-0 rounded-xl [&>span]:hidden" />
        <span className="min-w-0 flex-1">
          <span className="block font-semibold leading-snug">{c.name}</span>
          <span className="block text-sm text-[#33365f]">{p.title} · {PROJECT_TYPE_LABEL[p.type]}</span>
          <span className="block text-sm text-muted">{org.name} · {app.matchSnapshot}% fit</span>
        </span>
        <Icon name="chevron" size={18} />
      </Link>

      <section className="mt-7">
        <h2 className="mb-4 text-lg font-bold">Your application status</h2>
        <ol>
          {steps.map((s, i) => {
            const last = i === steps.length - 1;
            const lineOn = steps.slice(i + 1).some((x) => x.done);
            const isCurrent = i === current;
            const name = last && s.done ? STATUS_LABEL[app.status] : s.name + (s.name === "Audition" && app.round > 0 && s.done ? `, round ${app.round}` : "");
            return (
              <li key={s.name} className="flex gap-4" aria-current={isCurrent ? "step" : undefined}>
                <span className="flex flex-col items-center">
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${s.done ? (over && last ? "bg-[#6c6f96] text-white" : "bg-brand text-white") : "border-[2.5px] border-[#c9bdf5] bg-card"}`}>
                    {s.done ? <Icon name={over && last ? "close" : "check"} size={19} stroke={2.6} /> : <span className="h-2.5 w-2.5 rounded-full bg-[#c9bdf5]" />}
                  </span>
                  {!last && <span className={`w-[2.5px] flex-1 ${lineOn ? "bg-brand" : "bg-[#dcd4fa]"}`} />}
                </span>
                <span className={last ? "pb-2" : "min-h-18 pb-5"}>
                  <span className={`block pt-1.5 font-semibold ${s.done ? "" : "text-[#44476e]"}`}>{name}</span>
                  <span className="block text-sm text-muted">{i === 0 ? formatDateTime(app.createdAt) : isCurrent ? `Updated ${formatDate(app.updatedAt)}` : s.done ? "" : over ? "" : s.waiting}</span>
                </span>
              </li>
            );
          })}
        </ol>
        {app.status === "not_selected" && <p className="mt-3 rounded-2xl bg-tint p-4 text-sm">Not selected this time. Your profile stays visible to {org.name} for future roles.</p>}
      </section>

      {(shared.length > 0 || app.note) && (
        <section className="mt-6">
          <h2 className="mb-2 text-lg font-bold">What you sent</h2>
          <ul className="divide-y divide-line">{shared.map((m) => <li key={m.id} className="py-2.5">{m.title}</li>)}</ul>
          {app.note && <p className="mt-2 rounded-2xl bg-tint p-4 text-[15px]">“{app.note}”</p>}
        </section>
      )}
    </div>
  );
}
