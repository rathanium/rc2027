import Link from "next/link";
import { notFound } from "next/navigation";
import { applyToRole, reportItem, toggleSave } from "@/app/actions";
import { ClapperScene } from "@/components/art";
import { Icon } from "@/components/icons";
import { Fact, MatchBreakdown, Notice, Verified, btnGhost, btnPrimary, check, input, label } from "@/components/ui";
import { BRAND } from "@/lib/brand";
import { PROJECT_TYPE_LABEL, STATUS_LABEL, daysLeft, formatDate } from "@/lib/format";
import { cmToFeet, matchArtist } from "@/lib/matching";
import { requireUser } from "@/lib/session";
import { applicationsForArtist, getArtist, getCall, savedIds } from "@/lib/store";
import type { Character } from "@/lib/types";

const range = (lo?: string | number, hi?: string | number) => (lo != null && hi != null ? `${lo} to ${hi}` : lo != null ? `${lo} or more` : `up to ${hi}`);

function requirements(c: Character): string[] {
  const feet = (cm?: number) => (cm == null ? undefined : cmToFeet(cm));
  return [
    c.ageMin != null || c.ageMax != null ? `Age: ${range(c.ageMin, c.ageMax)}` : "",
    c.heightMinCm != null || c.heightMaxCm != null ? `Height: ${range(feet(c.heightMinCm), feet(c.heightMaxCm))}` : "",
    c.languages.length ? `Speaks ${c.languages.join(" and ")}` : "",
    c.skills.length ? c.skills.join(", ") : "",
    c.bodyTypes.length ? `Body type: ${c.bodyTypes.join(" or ")}` : "",
    c.appearanceTags.length ? `Appearance: ${c.appearanceTags.join(", ")}` : "",
    c.experiencePref === "either" ? "Freshers welcome" : c.experiencePref === "fresher" ? "Looking for a fresher" : "Experienced artist",
  ].filter(Boolean);
}

export default async function CallPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ reported?: string }> }) {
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

  return (
    <article className="rc-rise">
      <div className="relative h-64 overflow-hidden text-white">
        <ClapperScene project={p} />
        <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-transparent" />
        <div className="relative flex justify-between p-3">
          <Link href="/artist/discover" aria-label="Back to roles" className="flex h-11 w-11 items-center justify-center"><Icon name="back" size={25} /></Link>
          <form action={toggleSave}>
            <input type="hidden" name="characterId" value={c.id} />
            <button aria-pressed={saved} aria-label="Save this role" className="flex h-11 w-11 items-center justify-center"><Icon name="bookmark" size={25} fill={saved} /></button>
          </form>
        </div>
      </div>

      <div className="relative -mt-6 space-y-6 rounded-t-3xl bg-card px-5 pt-7">
        <span className="absolute -top-5 left-5 rounded-full bg-lilac px-4 py-2 text-sm font-semibold text-[#4a22b8]">{PROJECT_TYPE_LABEL[p.type]}</span>
        <div>
          <h1 className="text-[26px] font-bold leading-tight">{c.name}</h1>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-1.5 text-[15px] text-[#33365f]">{p.title}, {p.genre.toLowerCase()} by {org.name}{org.verified && <Verified size={16} label="Verified production house" />}</p>
        </div>

        {sp.reported && <Notice>Thanks. Our team will review this casting call.</Notice>}

        <div className="grid grid-cols-3 divide-x divide-line border-y border-line py-4">
          <Fact icon="rupee" note="Payment">{c.remuneration ?? "Not stated"}</Fact>
          <Fact icon="calendar" note="Shoot">{c.shootDates ?? "To be decided"}</Fact>
          <Fact icon="pin" note="Location">{c.shootCity ?? p.locations.join(", ")}</Fact>
        </div>

        <section>
          <h2 className="mb-1 text-lg font-bold">About the role</h2>
          <p className="leading-relaxed text-[#33365f]">{c.description}</p>
          <p className="mt-2 text-[15px] text-muted">Directed by {p.director}. Apply by {formatDate(c.deadline)} ({daysLeft(c.deadline).toLowerCase()}).</p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-bold">Requirements</h2>
          <ul className="space-y-2">
            {requirements(c).map((r) => <li key={r} className="flex gap-2.5"><Icon name="check" size={20} stroke={2.4} className="mt-0.5 text-brand" />{r}</li>)}
          </ul>
        </section>

        <section className="rounded-2xl bg-tint p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-bold">Your fit</h2>
            <span className="text-3xl font-bold text-brand">{match.score}%</span>
          </div>
          <MatchBreakdown match={match} />
          <p className="mt-3 text-sm text-muted">Fit only guides you. You can apply to any role, and the casting team sees your full portfolio.</p>
        </section>

        <section>
          <h2 className="mb-1 text-lg font-bold">How to audition</h2>
          <p className="leading-relaxed text-[#33365f]">{c.auditionInstructions}</p>
          {c.minorRole && <p className="mt-2 rounded-2xl bg-peach p-3.5 text-[15px]">Role for a child artist: a parent or guardian applies, approves every step and attends every audition.</p>}
        </section>

        <p className="flex gap-3 rounded-2xl bg-[#e3f8ec] p-3.5 text-sm text-[#0a5c30]"><Icon name="shield" />Free to apply. {BRAND} and genuine production houses never ask artists for money. Report any request for fees.</p>

        {existing ? (
          <Link href={`/artist/auditions/${existing.id}`} className={`${btnGhost} w-full`}>{STATUS_LABEL[existing.status]}. View your application</Link>
        ) : closed ? (
          <p className="rounded-2xl bg-tint p-4 text-center text-muted">Applications for this role have closed.</p>
        ) : (
          <form id="apply" action={applyToRole} className="space-y-5 border-t border-line pt-6">
            <input type="hidden" name="characterId" value={c.id} />
            <fieldset>
              <legend className="mb-2 text-lg font-bold">Send from your portfolio</legend>
              <div className="divide-y divide-line">
                {artist.media.map((m) => (
                  <label key={m.id} className="flex min-h-12 items-center gap-3 py-2">
                    <input type="checkbox" name="mediaIds" value={m.id} defaultChecked={!m.private} className={check} />
                    <span>{m.title}{m.private && <span className="block text-sm text-muted">Private, shared only with this house</span>}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <div>
              <label className={label} htmlFor="note">Note to the casting team (optional)</label>
              <textarea id="note" name="note" rows={3} className={`${input} h-auto py-3`} />
              <p className="mt-2 text-sm text-muted">Your phone number is not shared. The house can request it, and you decide.</p>
            </div>
            <button className={`${btnPrimary} w-full`}><Icon name="send" size={20} />Apply now</button>
          </form>
        )}

        <details className="pb-2">
          <summary className="flex min-h-11 w-fit list-none items-center text-sm text-muted underline">Report this casting call</summary>
          <form action={reportItem} className="mt-2 space-y-3 rounded-2xl border border-line p-4">
            <input type="hidden" name="targetType" value="character" />
            <input type="hidden" name="targetId" value={c.id} />
            <input type="hidden" name="back" value={`/artist/calls/${c.id}`} />
            <select name="reason" className={input} aria-label="Reason">
              <option value="fake_audition">Fake audition</option>
              <option value="payment_demand">Asked for money</option>
              <option value="harassment">Harassment</option>
              <option value="other">Something else</option>
            </select>
            <textarea name="details" rows={2} className={`${input} h-auto py-3`} placeholder="What happened?" aria-label="Details" />
            <button className={btnPrimary}>Send report</button>
          </form>
        </details>
      </div>
    </article>
  );
}
