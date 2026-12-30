import Link from "next/link";
import { toggleFollow } from "@/app/actions";
import { ArtistPhoto, ClapperScene, publicPhoto } from "@/components/art";
import { CallRow } from "@/components/call-row";
import { Icon, type IconName } from "@/components/icons";
import { NotificationBell } from "@/components/notification-bell";
import { ArtistAvatar, Avatar, Empty, Logo, Poster, SectionTitle, Stat, Verified, btnSmall } from "@/components/ui";
import { PROJECT_TYPE_LABEL, daysLeft, formatDate } from "@/lib/format";
import { requireUser } from "@/lib/session";
import { applicationsForArtist, followedIds, getArtist, getCall, listOpenCalls, listOrgs, notificationsFor, recommendedCalls, savedIds } from "@/lib/store";
import type { CastingCall, ProjectType } from "@/lib/types";

const TYPE_ICON: Record<ProjectType, IconName> = { feature_film: "slate", tv_serial: "tv", web_series: "play", short_film: "film", advertisement: "star", music_video: "music", theatre: "mask" };
const SHORTLISTED = ["shortlisted", "invited", "audition", "selected"];

function EventCard({ call, title, line }: { call: CastingCall; title: string; line: string }) {
  return (
    <Link href={`/artist/calls/${call.character.id}`} className="flex items-center gap-3.5 rounded-2xl border border-line bg-tint p-2 pr-3 hover:border-[#c3c8ec]">
      <span className="relative h-18 w-20 shrink-0 overflow-hidden rounded-xl"><ClapperScene project={call.project} /></span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold leading-snug">{title}</span>
        <span className="block text-sm text-[#44476e]">{line}</span>
        <span className="block text-sm text-[#44476e]">{call.character.shootCity ?? call.project.locations[0]}</span>
      </span>
      <Icon name="chevron" size={18} />
    </Link>
  );
}

export default async function ArtistHome() {
  const user = await requireUser("artist");
  const artist = getArtist(user.artistId!)!;
  const recs = recommendedCalls(artist.id);
  const saved = savedIds(user.id);
  const following = followedIds(user.id);
  const apps = applicationsForArtist(artist.id);
  const applied = new Set(apps.map((a) => a.characterId));
  const fits = recs.filter((r) => r.match.score >= 80).length;
  const invites = apps.filter((a) => a.status === "invited" || a.status === "audition").map((a) => getCall(a.characterId)).filter((c) => !!c);
  const closing = recs.filter((r) => !applied.has(r.call.character.id)).sort((a, b) => a.call.character.deadline.localeCompare(b.call.character.deadline)).slice(0, 2);
  const open = listOpenCalls();
  const projects = [...new Map(open.map((c) => [c.project.id, c.project])).values()];
  const counts = open.reduce<Record<string, number>>((m, c) => ((m[c.project.type] = (m[c.project.type] ?? 0) + 1), m), {});
  const unread = notificationsFor(user.id).filter((n) => !n.read).length;

  return (
    <div className="rc-rise space-y-7 px-4 pb-4 pt-2">
      <div>
        <header className="flex h-14 items-center gap-1">
          <span className="flex-1"><Logo href="/artist" /></span>
          <NotificationBell userId={user.id} initialCount={unread} href="/artist/activity" />
          <Link href="/artist/profile" aria-label="Your profile" className="ml-1"><ArtistAvatar artist={artist} size={38} /></Link>
        </header>
        <section className="relative mt-2 overflow-hidden rounded-3xl bg-gradient-to-br from-[#d9c6ff] via-[#cbb2fb] to-[#a98af2]">
          <ArtistPhoto artist={artist} url={publicPhoto(artist)} eager className="absolute inset-y-0 right-0 h-full w-2/5 [mask-image:linear-gradient(to_right,transparent,#000_45%)]" />
          <div className="relative w-[66%] space-y-1.5 py-7 pl-5">
            <h1 className="flex items-center gap-2 text-2xl font-bold leading-tight"><Icon name="star" size={22} fill className="text-star" />Hello, {artist.displayName.split(" ")[0]}!</h1>
            <p className="text-[15px] leading-snug">{fits > 0 ? `Keep shining. ${fits} open ${fits === 1 ? "role fits" : "roles fit"} you well right now.` : "Keep shining. New opportunities are on the way."}</p>
          </div>
        </section>
      </div>

      <section>
        <SectionTitle href="/artist/auditions">Your stats</SectionTitle>
        <div className="grid grid-cols-3 gap-3">
          <Stat icon="slate" value={fits} label="Good fits" tone="peach" href="/artist/discover" />
          <Stat icon="star" value={apps.filter((a) => SHORTLISTED.includes(a.status)).length} label="Shortlists" tone="peach" href="/artist/auditions" />
          <Stat icon="send" value={apps.length} label="Applications" tone="sky" href="/artist/auditions" />
        </div>
      </section>

      {(invites.length > 0 || closing.length > 0) && (
        <section>
          <SectionTitle href={invites.length ? "/artist/auditions?tab=invited" : "/artist/discover"}>Coming up</SectionTitle>
          <div className="space-y-2.5">
            {invites.map((c) => <EventCard key={c.character.id} call={c} title={`Audition for ${c.project.title}`} line={`${c.org.name} invited you`} />)}
            {closing.map(({ call }) => <EventCard key={call.character.id} call={call} title={call.character.name} line={`Apply by ${formatDate(call.character.deadline)} · ${daysLeft(call.character.deadline)}`} />)}
          </div>
        </section>
      )}

      <section>
        <SectionTitle href="/artist/discover">Recommended for you</SectionTitle>
        <div className="space-y-2.5">
          {recs.length ? recs.slice(0, 4).map((r) => <CallRow key={r.call.character.id} call={r.call} score={r.match.score} saved={saved.includes(r.call.character.id)} />) : <Empty>No open roles match yet. Complete your profile to get better suggestions.</Empty>}
        </div>
      </section>

      <section>
        <SectionTitle>Browse by category</SectionTitle>
        <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4">
          {(Object.keys(PROJECT_TYPE_LABEL) as ProjectType[]).map((t) => (
            <Link key={t} href={`/artist/discover?type=${t}`} className="w-20 shrink-0 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-sky text-brand"><Icon name={TYPE_ICON[t]} size={26} /></span>
              <span className="mt-1.5 block text-sm font-medium leading-tight">{PROJECT_TYPE_LABEL[t]}</span>
              <span className="text-xs text-muted">{counts[t] ?? 0} open</span>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <SectionTitle>Recently announced</SectionTitle>
        <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-1">
          {projects.map((p) => (
            <div key={p.id} className="w-32 shrink-0">
              <Poster project={p} small className="h-44 rounded-2xl" />
              <p className="mt-1.5 truncate text-[15px] font-semibold">{p.title}</p>
              <p className="text-sm text-muted">{PROJECT_TYPE_LABEL[p.type]}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <SectionTitle>Production houses</SectionTitle>
        <ul className="space-y-3.5">
          {listOrgs().filter((o) => o.verified).map((o) => {
            const on = following.includes(o.id);
            return (
              <li key={o.id} className="flex items-center gap-3">
                <Avatar name={o.name} />
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 font-semibold">{o.name} <Verified size={16} /></p>
                  <p className="text-sm text-muted">{o.city}</p>
                </div>
                <form action={toggleFollow}>
                  <input type="hidden" name="targetId" value={o.id} />
                  <button aria-pressed={on} aria-label={`Follow ${o.name}`} className={`${btnSmall} ${on ? "bg-tint text-ink" : "bg-brand text-white hover:bg-brand-dark"}`}>{on ? "Following" : "Follow"}</button>
                </form>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
