import { notFound } from "next/navigation";
import { applyToRole, reportItem, toggleSave } from "@/app/actions";
import { MatchBreakdown, Poster, btnGhost, btnPrimary, input, label } from "@/components/ui";
import { PROJECT_TYPE_LABEL, STATUS_LABEL, daysLeft, formatDate } from "@/lib/format";
import { matchArtist } from "@/lib/matching";
import { requireUser } from "@/lib/session";
import { applicationsForArtist, getArtist, getCall, savedIds } from "@/lib/store";

export default async function CallPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ applied?: string; reported?: string }> }) {
  const { id } = await params;
  const sp = await searchParams;
  const user = await requireUser("artist");
  const call = getCall(id);
  if (!call) notFound();
  const artist = getArtist(user.artistId!)!;
  const { character: c, project: p, org } = call;
  const match = matchArtist(c, artist);
  const existing = applicationsForArtist(artist.id).find((a) => a.characterId === c.id);
  const saved = savedIds(user.id).includes(c.id);
  const closed = daysLeft(c.deadline) === "Closed";

  const facts: [string, string | undefined][] = [
    ["Project", `${p.title} (${PROJECT_TYPE_LABEL[p.type]}, ${p.genre})`],
    ["Production house", `${org.name}${org.verified ? " ✓ verified" : ""}`],
    ["Director", p.director],
    ["Location", c.shootCity ?? p.locations.join(", ")],
    ["Shoot", c.shootDates],
    ["Payment", c.remuneration],
    ["Apply by", `${formatDate(c.deadline)} · ${daysLeft(c.deadline)}`],
  ];

  return (
    <article className="pb-6">
      <Poster project={p} className="h-52" />
      <div className="space-y-5 px-4 pt-4">
        <div>
          <h1 className="font-display text-3xl font-bold uppercase leading-tight">{c.name}</h1>
          <p className="mt-2 text-sm leading-relaxed">{c.description}</p>
        </div>

        {sp.applied && <p role="status" className="rounded bg-[#fff0ee] p-3 text-sm text-[#8a2a22]">Application sent. Track it under Auditions.</p>}
        {sp.reported && <p role="status" className="rounded bg-[#fff0ee] p-3 text-sm text-[#8a2a22]">Thanks. Our team will review this casting call.</p>}

        <dl className="grid grid-cols-[120px_1fr] gap-x-3 gap-y-2 rounded border border-line bg-card p-4 text-sm">
          {facts.filter(([, v]) => v).map(([k, v]) => (
            <div key={k} className="contents">
              <dt className="font-semibold uppercase text-muted">{k}</dt>
              <dd className="font-medium">{v}</dd>
            </div>
          ))}
        </dl>

        <section className="rounded border border-line bg-card p-4">
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="font-semibold uppercase text-muted">Your fit</h2>
            <span className="font-display text-3xl font-bold text-coral">{match.score}%</span>
          </div>
          <MatchBreakdown match={match} />
          <p className="mt-3 text-xs text-muted">Fit only guides you. You can apply to any role, and the casting team sees your full portfolio.</p>
        </section>

        <section>
          <h2 className="font-semibold uppercase text-muted">Audition details</h2>
          <p className="mt-1 text-sm leading-relaxed">{c.auditionInstructions}</p>
          {c.minorRole && <p className="mt-2 text-sm text-bronze">Role for a child artist: a parent or guardian applies, approves every step and attends every audition.</p>}
        </section>

        <p className="rounded bg-charcoal p-3 text-sm text-white/80">Free to apply. ReelChair and genuine production houses never ask artists for money. Report any request for fees.</p>

        {existing ? (
          <div className="rounded border border-line bg-card p-4 text-sm">
            You applied on {formatDate(existing.createdAt)}. Status: <strong>{STATUS_LABEL[existing.status]}</strong>
          </div>
        ) : closed ? (
          <p className="text-sm text-muted">Applications for this role have closed.</p>
        ) : (
          <form action={applyToRole} className="space-y-4 rounded border border-line bg-card p-4">
            <input type="hidden" name="characterId" value={c.id} />
            <fieldset>
              <legend className={label}>Share from your portfolio</legend>
              <div className="space-y-2">
                {artist.media.map((m) => (
                  <label key={m.id} className="flex items-center gap-3 text-sm">
                    <input type="checkbox" name="mediaIds" value={m.id} defaultChecked={!m.private} className="h-5 w-5 accent-[#ef5b52]" />
                    {m.title}
                    <span className="text-xs text-muted">{m.kind.replace("_", " ")}{m.private ? " · private, shared only with this house" : ""}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <div>
              <label className={label} htmlFor="note">Note to the casting team (optional)</label>
              <textarea id="note" name="note" rows={3} className={`${input} h-auto py-2`} />
            </div>
            <p className="text-xs text-muted">Your phone number is not shared. The house can request it, and you decide.</p>
            <button className={`${btnPrimary} w-full`}>Apply with my portfolio</button>
          </form>
        )}

        <div className="flex gap-2">
          <form action={toggleSave}>
            <input type="hidden" name="characterId" value={c.id} />
            <button className={btnGhost}>{saved ? "Saved ✓" : "Save"}</button>
          </form>
          <details className="flex-1">
            <summary className={`${btnGhost} cursor-pointer list-none`}>Report</summary>
            <form action={reportItem} className="mt-2 space-y-2 rounded border border-line bg-card p-3">
              <input type="hidden" name="targetType" value="character" />
              <input type="hidden" name="targetId" value={c.id} />
              <input type="hidden" name="back" value={`/artist/calls/${c.id}`} />
              <select name="reason" className={input} aria-label="Reason">
                <option value="fake_audition">Fake audition</option>
                <option value="payment_demand">Asked for money</option>
                <option value="harassment">Harassment</option>
                <option value="other">Something else</option>
              </select>
              <textarea name="details" rows={2} className={`${input} h-auto py-2`} placeholder="What happened?" aria-label="Details" />
              <button className={btnPrimary}>Send report</button>
            </form>
          </details>
        </div>
      </div>
    </article>
  );
}
