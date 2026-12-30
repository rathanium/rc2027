import Link from "next/link";
import { notFound } from "next/navigation";
import { inviteArtist, reportItem, setStatus } from "@/app/actions";
import { publicPhoto } from "@/components/art";
import { SaveArtistButton } from "@/components/artist-card";
import { ArtistFacts, ArtistHero, ArtistTabs } from "@/components/artist-view";
import { Icon } from "@/components/icons";
import { MatchBreakdown, Notice, btnGhost, btnOutline, btnPrimary, btnSmall, input } from "@/components/ui";
import { BRAND } from "@/lib/brand";
import { STATUS_LABEL, daysLeft } from "@/lib/format";
import { matchArtist } from "@/lib/matching";
import { requireUser } from "@/lib/session";
import { applicationsForCharacter, charactersForProject, getArtist, getCharacter, getOrg, projectsForOrg, rankTalent, shortlistedArtistIds } from "@/lib/store";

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
  const saved = shortlistedArtistIds(user.id).includes(a.id);
  const first = a.displayName.split(" ")[0];
  // With no role chosen yet, offer the open roles this artist could be invited for.
  const inviteRoles = c
    ? []
    : projectsForOrg(org.id)
        .flatMap((p) => charactersForProject(p.id).map((r) => ({ r, p })))
        .filter(({ r }) => r.minorRole === a.isMinor && daysLeft(r.deadline) !== "Closed" && rankTalent(r.id).some((x) => x.artist.id === a.id) && !applicationsForCharacter(r.id).some((x) => x.artistId === a.id));

  return (
    <div className="rc-rise md:pt-8">
      <div className="lg:grid lg:grid-cols-[24rem_1fr] lg:items-start lg:gap-8">
        <div className="md:mx-auto md:max-w-xl md:overflow-hidden md:rounded-3xl lg:sticky lg:top-8 lg:mx-0">
          <ArtistHero
            artist={a}
            photo={publicPhoto(a)}
            top={
              <>
                <Link href={c ? `/studio/talent?character=${c.id}` : "/studio/talent?sort=all"} aria-label="Back to artists" className="flex h-11 w-11 items-center justify-center"><Icon name="back" size={25} /></Link>
                {!a.isMinor && <SaveArtistButton artist={a} saved={saved} />}
              </>
            }
          >
            {match && <p className="flex items-center gap-1.5 font-medium"><Icon name="star" size={18} fill className="text-star" />{match.score}% fit for {c!.name}</p>}
          </ArtistHero>
        </div>

        <div className="relative -mt-6 space-y-7 rounded-t-3xl bg-card px-5 pt-6 md:mx-auto md:max-w-xl md:rounded-3xl md:pb-6 lg:mx-0 lg:mt-0 lg:max-w-none lg:border lg:border-line lg:p-7 lg:shadow-card">
          {sp.reported && <Notice>Report sent to the {BRAND} team.</Notice>}
          <ArtistFacts artist={a} />

          {c && app && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                {(["invited", "shortlisted"] as const).map((s) => {
                  const current = s === app.status;
                  return (
                    <form key={s} action={setStatus}>
                      <input type="hidden" name="applicationId" value={app.id} />
                      <input type="hidden" name="status" value={s} />
                      <button disabled={current} className={`${s === "invited" ? btnPrimary : btnOutline} w-full`}>
                        <Icon name={current ? "check" : s === "invited" ? "mail" : "bookmark"} size={20} />
                        {s === "invited" ? (current ? "Invited" : "Invite") : current ? "Shortlisted" : "Shortlist"}
                      </button>
                    </form>
                  );
                })}
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted">Application for {c.name}: <strong className="text-ink">{STATUS_LABEL[app.status]}</strong></span>
                {app.status !== "not_selected" && (
                  <form action={setStatus}>
                    <input type="hidden" name="applicationId" value={app.id} />
                    <input type="hidden" name="status" value="not_selected" />
                    <button className={`${btnSmall} text-muted hover:bg-tint`}>Not now</button>
                  </form>
                )}
              </div>
            </div>
          )}
          {c && !app && (
            <form action={inviteArtist}>
              <input type="hidden" name="characterId" value={c.id} />
              <input type="hidden" name="artistId" value={a.id} />
              <button className={`${btnPrimary} w-full`}><Icon name="mail" size={20} />Invite to audition for {c.name.split(",")[0]}</button>
            </form>
          )}
          {inviteRoles.length > 0 && (
            <form action={inviteArtist} className="space-y-2.5">
              <input type="hidden" name="artistId" value={a.id} />
              <label className="block text-sm font-semibold">
                Invite {first} to audition for
                <select name="characterId" className={`${input} mt-1.5 font-normal`}>{inviteRoles.map(({ r, p }) => <option key={r.id} value={r.id}>{r.name} ({p.title})</option>)}</select>
              </label>
              <button className={`${btnPrimary} w-full`}><Icon name="mail" size={20} />Send invitation</button>
            </form>
          )}

          <ArtistTabs artist={a} media={visibleMedia} />

          {match && (
            <section className="rounded-2xl bg-tint p-4">
              <div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-bold">Why {match.score}%</h2><span className="text-sm text-muted">for {c!.name}</span></div>
              <MatchBreakdown match={match} />
            </section>
          )}

          <section>
            <h2 className="mb-1 text-lg font-bold">Contact</h2>
            <p className="text-[15px] text-muted">{a.contactNeedsApproval ? `${first} shares phone and email only after approving a request. Invite ${first} to audition to get in touch.` : `${first} shares contact details with verified houses. They appear here once real accounts are connected.`}</p>
          </section>

          <details>
            <summary className="flex min-h-11 w-fit list-none items-center text-sm text-muted underline">Report this profile</summary>
            <form action={reportItem} className="mt-2 flex flex-wrap gap-3">
              <input type="hidden" name="targetType" value="artist" />
              <input type="hidden" name="targetId" value={a.id} />
              <input type="hidden" name="back" value={`/studio/artists/${a.id}${c ? `?character=${c.id}` : ""}`} />
              <select name="reason" className={input} aria-label="Reason"><option value="fake_profile">Fake profile</option><option value="inappropriate_media">Inappropriate media</option><option value="other">Other</option></select>
              <button className={btnGhost}>Send report</button>
            </form>
          </details>
        </div>
      </div>
    </div>
  );
}
