import { notFound } from "next/navigation";
import { inviteArtist, reportItem, setStatus } from "@/app/actions";
import { Avatar, MatchBreakdown, btnGhost, btnPrimary } from "@/components/ui";
import { PROJECT_TYPE_LABEL, STATUS_LABEL } from "@/lib/format";
import { ageOn, cmToFeet, matchArtist } from "@/lib/matching";
import { requireUser } from "@/lib/session";
import { applicationsForCharacter, getArtist, getCharacter, getOrg } from "@/lib/store";

export default async function ArtistForStudio({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ character?: string; reported?: string }> }) {
  const { id } = await params;
  const sp = await searchParams;
  const user = await requireUser("filmmaker");
  const a = getArtist(id);
  const org = getOrg(user.orgId!)!;
  if (!a || a.visibility === "hidden" || (a.visibility === "verified_only" && !org.verified)) notFound();
  const c = sp.character ? getCharacter(sp.character) : undefined;
  const match = c ? matchArtist(c, a) : undefined;
  const app = c ? applicationsForCharacter(c.id).find((x) => x.artistId === a.id) : undefined;
  const visibleMedia = a.media.filter((m) => !m.private || app?.mediaIds.includes(m.id));

  return (
    <div className="max-w-4xl space-y-6">
      {sp.reported && <p role="status" className="rounded bg-[#fff0ee] p-3 text-sm text-[#8a2a22]">Report sent to the ReelChair team.</p>}
      <div className="flex flex-wrap items-center gap-5">
        <Avatar name={a.displayName} size={96} />
        <div className="flex-1">
          <h1 className="font-display text-4xl font-bold uppercase">{a.displayName}</h1>
          <p className="text-sm text-muted">{ageOn(a.dateOfBirth)} · {cmToFeet(a.heightCm)} · {a.bodyType} · {a.city}{a.willingToTravel ? ", willing to travel" : ""}</p>
          <p className="text-sm">{a.languages.map((l) => `${l.language} (${l.proficiency})`).join(", ")}</p>
        </div>
        {match && <p className="text-right"><span className="block font-display text-5xl font-bold text-coral">{match.score}%</span><span className="text-xs text-muted">match for {c!.name}</span></p>}
      </div>

      {match && (
        <section className="rounded border border-line bg-card p-4">
          <h2 className="mb-2 text-sm font-semibold">Why this score</h2>
          <MatchBreakdown match={match} />
        </section>
      )}

      {c && (
        <div className="flex flex-wrap gap-2">
          {app ? (
            <>
              <span className="self-center text-sm text-muted">Application: {STATUS_LABEL[app.status]}</span>
              {(["shortlisted", "invited", "not_selected"] as const).filter((s) => s !== app.status).map((s) => (
                <form key={s} action={setStatus}>
                  <input type="hidden" name="applicationId" value={app.id} />
                  <input type="hidden" name="status" value={s} />
                  <button className={s === "not_selected" ? btnGhost : btnPrimary}>{s === "shortlisted" ? "Shortlist" : s === "invited" ? "Invite to audition" : "Not now"}</button>
                </form>
              ))}
            </>
          ) : (
            <form action={inviteArtist}>
              <input type="hidden" name="characterId" value={c.id} />
              <input type="hidden" name="artistId" value={a.id} />
              <button className={btnPrimary}>Invite to audition for {c.name}</button>
            </form>
          )}
        </div>
      )}

      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded border border-line bg-card p-4">
          <h2 className="mb-2 text-sm font-semibold">Portfolio</h2>
          <ul className="space-y-1 text-sm">{visibleMedia.map((m) => <li key={m.id}>{m.title} <span className="text-muted">· {m.kind.replace("_", " ")}</span></li>)}</ul>
          {!visibleMedia.length && <p className="text-sm text-muted">No public portfolio items yet.</p>}
        </div>
        <div className="rounded border border-line bg-card p-4">
          <h2 className="mb-2 text-sm font-semibold">Skills and credits</h2>
          <p className="text-sm">{a.skills.join(" · ") || "None listed"}</p>
          <ul className="mt-2 list-disc pl-5 text-sm text-muted">{a.credits.map((x) => <li key={x}>{x}</li>)}</ul>
          <p className="mt-2 text-xs text-muted">Interested in: {a.categories.map((x) => PROJECT_TYPE_LABEL[x]).join(", ")}</p>
        </div>
      </section>

      <section className="rounded border border-line bg-card p-4 text-sm">
        <h2 className="mb-1 font-semibold">Contact</h2>
        {a.contactNeedsApproval ? <p className="text-muted">Hidden. {a.displayName.split(" ")[0]} shares phone and email after approving a contact request. Message them by inviting to audition.</p> : <p className="text-muted">Shared with verified houses once Supabase is connected.</p>}
      </section>

      <details>
        <summary className="cursor-pointer text-sm text-muted underline">Report this profile</summary>
        <form action={reportItem} className="mt-2 flex flex-wrap gap-2">
          <input type="hidden" name="targetType" value="artist" />
          <input type="hidden" name="targetId" value={a.id} />
          <input type="hidden" name="back" value={`/studio/artists/${a.id}${c ? `?character=${c.id}` : ""}`} />
          <select name="reason" className="h-10 rounded border border-line bg-card px-2 text-sm" aria-label="Reason"><option value="fake_profile">Fake profile</option><option value="inappropriate_media">Inappropriate media</option><option value="other">Other</option></select>
          <button className={btnGhost}>Send report</button>
        </form>
      </details>
    </div>
  );
}
