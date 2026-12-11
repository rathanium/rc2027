import { signOut, updatePrivacy } from "@/app/actions";
import { SectionTitle, btnGhost, btnPrimary, input } from "@/components/ui";
import { PROJECT_TYPE_LABEL } from "@/lib/format";
import { ageOn, cmToFeet } from "@/lib/matching";
import { requireUser } from "@/lib/session";
import { applicationsForArtist, getArtist, isOnDiscover } from "@/lib/store";
import { DiscoverToggle } from "@/components/discover-toggle";

export default async function Profile({ searchParams }: { searchParams: Promise<{ discoverError?: string }> }) {
  const { discoverError } = await searchParams;
  const user = await requireUser("artist");
  const a = getArtist(user.artistId!)!;
  const apps = applicationsForArtist(a.id);
  const filled = [a.bio, a.media.length >= 3, a.media.some((m) => m.kind === "audition"), a.skills.length, a.credits.length, a.availableFrom, a.remunerationNote].filter(Boolean).length;
  const complete = Math.round((filled / 7) * 100);

  const details: [string, string][] = [
    ["Age", String(ageOn(a.dateOfBirth))],
    ["Height", `${cmToFeet(a.heightCm)} (${a.heightCm} cm)`],
    ["Body type", a.bodyType],
    ["Based in", `${a.city}, ${a.state}`],
    ["Travel", a.willingToTravel ? "Willing to travel" : "Prefers local work"],
    ["Experience", a.experienceLevel === "experienced" ? "Experienced" : "Fresher"],
    ["Interested in", a.categories.map((c) => PROJECT_TYPE_LABEL[c]).join(", ")],
  ];

  return (
    <div>
      <section className="bg-black px-4 pb-5 pt-8 text-center text-white">
        <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-full bg-[#4a3a30] font-display text-4xl font-bold text-gold">{a.displayName.split(" ").map((w) => w[0]).join("")}</div>
        <h1 className="mt-3 font-display text-3xl font-bold uppercase">{a.displayName}</h1>
        {a.displayNameKn && <p className="text-sm text-gold">{a.displayNameKn}</p>}
        <p className="mt-1 font-display text-sm font-semibold uppercase text-coral">{a.skills.slice(0, 3).join(" | ")}</p>
        <div className="mt-4 grid grid-cols-3 border-t border-white/15 pt-3">
          <div><p className="text-2xl">{apps.length}</p><p className="text-xs text-white/60">Applications</p></div>
          <div><p className="text-2xl">{apps.filter((x) => ["shortlisted", "invited", "audition", "selected"].includes(x.status)).length}</p><p className="text-xs text-white/60">Shortlisted</p></div>
          <div><p className="text-2xl">{a.media.length}</p><p className="text-xs text-white/60">Portfolio items</p></div>
        </div>
      </section>

      <div className="space-y-6 px-4 py-5">
        <div>
          <div className="flex justify-between text-sm"><span>Profile {complete}% complete</span><span className="text-coral">{complete < 100 ? "Add your availability and fee" : "Looking great"}</span></div>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full border border-coral"><div className="h-full bg-coral" style={{ width: `${complete}%` }} /></div>
        </div>

        {a.bio && <p className="text-sm leading-relaxed">{a.bio}</p>}

        <section>
          <SectionTitle>Portfolio</SectionTitle>
          <ul className="grid grid-cols-2 gap-2">
            {a.media.map((m) => (
              <li key={m.id} className="overflow-hidden rounded border border-line bg-card text-sm">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {m.url && <img src={m.url} alt={m.title} className="aspect-[3/4] w-full object-cover" />}
                <div className="p-3">
                <p className="font-medium">{m.title}</p>
                <p className="text-xs text-muted">{m.kind.replace("_", " ")}{m.durationSec ? ` · ${Math.floor(m.durationSec / 60)}:${String(m.durationSec % 60).padStart(2, "0")}` : ""}{m.private ? " · private" : ""}</p>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-muted">Photo and video upload arrives with Supabase Storage and the video provider.</p>
        </section>

        <section id="discover" className="scroll-mt-16">
          <SectionTitle>Show on Discover</SectionTitle>
          <div className="divide-y divide-line rounded border border-line bg-card px-4">
            <DiscoverToggle
              kind="profile"
              refId={a.id}
              on={isOnDiscover("profile", a.id)}
              back="/artist/profile#discover"
              label="Spotlight my profile"
              note="Paid placement. Free while ReelChair is in launch."
              disabled={a.isMinor ? "Child profiles never appear on Discover." : a.visibility === "hidden" ? "Your profile is hidden. Change Privacy below first." : undefined}
            />
            {a.media.filter((m) => m.kind === "photo").map((m) => (
              <DiscoverToggle key={m.id} kind="photo" refId={m.id} on={isOnDiscover("photo", m.id)} back="/artist/profile#discover" label={m.title} disabled={a.isMinor ? "Child profiles never appear on Discover." : m.private ? "Private photo. Make it public to show it." : undefined} />
            ))}
          </div>
          {discoverError && <p role="alert" className="mt-2 text-sm text-coral">{discoverError}</p>}
          <p className="mt-2 text-xs text-muted">{a.visibility === "verified_only" ? "Your profile is set to verified filmmakers only, so only they will see these on Discover." : "Anyone on ReelChair can see what you show on Discover."}</p>
        </section>

        <section>
          <SectionTitle>Details</SectionTitle>
          <dl className="grid grid-cols-[120px_1fr] gap-x-3 gap-y-2 text-sm">
            {details.map(([k, v]) => (
              <div key={k} className="contents"><dt className="font-semibold uppercase text-muted">{k}</dt><dd className="capitalize">{v}</dd></div>
            ))}
          </dl>
        </section>

        <section>
          <SectionTitle>Languages</SectionTitle>
          <ul className="space-y-1 text-sm">{a.languages.map((l) => <li key={l.language}>{l.language} <span className="text-muted">· {l.proficiency}</span></li>)}</ul>
        </section>

        <section>
          <SectionTitle>Skills and credits</SectionTitle>
          <div className="flex flex-wrap gap-2">{a.skills.map((s) => <span key={s} className="rounded-full border border-line bg-card px-3 py-1 text-sm">{s}</span>)}</div>
          <ul className="mt-3 list-disc pl-5 text-sm text-muted">{a.credits.map((c) => <li key={c}>{c}</li>)}</ul>
        </section>

        <section>
          <SectionTitle>Privacy</SectionTitle>
          <form action={updatePrivacy} className="space-y-3 rounded border border-line bg-card p-4">
            <label className="block text-sm">
              Who can see my profile
              <select name="visibility" defaultValue={a.visibility} className={`${input} mt-1`}>
                <option value="public">Everyone</option>
                <option value="verified_only">Verified filmmakers only</option>
                <option value="hidden">Hidden (only houses I apply to)</option>
              </select>
            </label>
            <label className="flex items-center gap-3 text-sm">
              <input type="checkbox" name="contactNeedsApproval" defaultChecked={a.contactNeedsApproval} className="h-5 w-5 accent-[#ef5b52]" />
              Share my phone and email only after I approve a request
            </label>
            <button className={btnPrimary}>Save privacy settings</button>
          </form>
        </section>

        <form action={signOut}><button className={`${btnGhost} w-full`}>Sign out</button></form>
      </div>
    </div>
  );
}
