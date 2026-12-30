import Link from "next/link";
import { signOut, updatePrivacy } from "@/app/actions";
import { publicPhoto } from "@/components/art";
import { ArtistFacts, ArtistHero, ArtistTabs } from "@/components/artist-view";
import { DiscoverToggle } from "@/components/discover-toggle";
import { Icon } from "@/components/icons";
import { Notice, Verified, btnGhost, btnPrimary, check, input, label } from "@/components/ui";
import { BRAND } from "@/lib/brand";
import { requireUser } from "@/lib/session";
import { applicationsForArtist, getArtist, isOnDiscover } from "@/lib/store";

export const metadata = { title: "Profile" };

export default async function Profile({ searchParams }: { searchParams: Promise<{ discoverError?: string }> }) {
  const { discoverError } = await searchParams;
  const user = await requireUser("artist");
  const a = getArtist(user.artistId!)!;
  const apps = applicationsForArtist(a.id);
  const todo = [
    [!!a.bio, "an introduction"],
    [a.media.length >= 3, "more portfolio items"],
    [a.media.some((m) => m.kind === "audition"), "an audition video"],
    [a.skills.length > 0, "your skills"],
    [a.credits.length > 0, "your credits"],
    [!!a.availableFrom, "your availability"],
    [!!a.remunerationNote, "your fee"],
  ] as const;
  const missing = todo.filter(([done]) => !done).map(([, what]) => what);
  const complete = Math.round(((todo.length - missing.length) / todo.length) * 100);
  const childNote = a.isMinor ? "Child profiles never appear on Explore." : undefined;

  return (
    <div className="rc-rise">
      <ArtistHero
        artist={a}
        photo={publicPhoto(a)}
        top={
          <>
            <Link href="/artist" aria-label="Back to home" className="flex h-11 w-11 items-center justify-center"><Icon name="back" size={25} /></Link>
            <a href="#privacy" className="flex h-11 items-center gap-1.5 rounded-full bg-black/35 px-4 text-sm font-medium backdrop-blur"><Icon name="lock" size={16} />Privacy</a>
          </>
        }
      />

      <div className="relative -mt-6 space-y-7 rounded-t-3xl bg-card px-5 pt-6">
        <ArtistFacts artist={a} />

        <div className="rounded-2xl bg-gradient-to-br from-lilac to-sky p-4">
          <div className="flex items-baseline justify-between gap-3"><p className="font-semibold">Profile {complete}% complete</p><p className="text-sm">{apps.length} {apps.length === 1 ? "application" : "applications"}</p></div>
          <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-white"><div className="h-full rounded-full bg-brand" style={{ width: `${complete}%` }} /></div>
          <p className="mt-2.5 text-sm">{missing.length ? `Still to add: ${missing.join(", ")}.` : "Everything is filled in. Looking great."}</p>
        </div>

        <ArtistTabs artist={a} media={a.media} own />

        <section id="discover" className="scroll-mt-4">
          <h2 className="text-lg font-bold">Show on Explore</h2>
          <div className="divide-y divide-line">
            <DiscoverToggle
              kind="profile"
              refId={a.id}
              on={isOnDiscover("profile", a.id)}
              back="/artist/profile#discover"
              label="Spotlight my profile"
              note={`Paid placement. Free while ${BRAND} is in launch.`}
              disabled={childNote ?? (a.visibility === "hidden" ? "Your profile is hidden. Change Privacy below first." : undefined)}
            />
            {a.media.filter((m) => m.kind === "photo").map((m) => (
              <DiscoverToggle key={m.id} kind="photo" refId={m.id} on={isOnDiscover("photo", m.id)} back="/artist/profile#discover" label={m.title} disabled={childNote ?? (m.private ? "Private photo. Make it public to show it." : undefined)} />
            ))}
          </div>
          {discoverError && <Notice tone="error">{discoverError}</Notice>}
          <p className="mt-2 text-sm text-muted">{a.visibility === "verified_only" ? "Your profile is set to verified filmmakers only, so only they see these on Explore." : `Anyone on ${BRAND} can see what you show on Explore.`}</p>
        </section>

        <section id="privacy" className="scroll-mt-4">
          <h2 className="mb-3 text-lg font-bold">Privacy</h2>
          <form action={updatePrivacy} className="space-y-4">
            <div>
              <label className={label} htmlFor="visibility">Who can see my profile</label>
              <select id="visibility" name="visibility" defaultValue={a.visibility} className={input}>
                <option value="public">Everyone</option>
                <option value="verified_only">Verified filmmakers only</option>
                <option value="hidden">Hidden (only houses I apply to)</option>
              </select>
            </div>
            <label className="flex items-center gap-3">
              <input type="checkbox" name="contactNeedsApproval" defaultChecked={a.contactNeedsApproval} className={check} />
              Share my phone and email only after I approve a request
            </label>
            <button className={`${btnPrimary} w-full`}>Save privacy settings</button>
          </form>
          <p className="mt-3 flex items-center gap-1.5 text-sm text-muted"><Verified size={16} /> marks houses our team has verified.</p>
        </section>

        <form action={signOut}><button className={`${btnGhost} w-full`}><Icon name="logout" size={20} />Sign out</button></form>
      </div>
    </div>
  );
}
