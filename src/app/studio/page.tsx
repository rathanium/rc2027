import Link from "next/link";
import { SunsetScene } from "@/components/art";
import { ArtistCard } from "@/components/artist-card";
import { Icon, type IconName } from "@/components/icons";
import { NotificationBell } from "@/components/notification-bell";
import { ArtistAvatar, Avatar, Empty, Logo, MatchPill, SectionTitle, Stat, card } from "@/components/ui";
import { STATUS_LABEL, daysLeft } from "@/lib/format";
import { requireUser } from "@/lib/session";
import { applicationsForCharacter, charactersForProject, getArtist, getOrg, listTalent, notificationsFor, projectsForOrg, rankTalent, shortlistedArtistIds } from "@/lib/store";

const KINDS: { href: string; label: string; icon: IconName; pink?: boolean }[] = [
  { href: "/studio/talent?sort=all", label: "Actors", icon: "slate" },
  { href: "/studio/talent?kind=dancer", label: "Dancers", icon: "dance" },
  { href: "/studio/talent?kind=singer", label: "Singers", icon: "music", pink: true },
  { href: "/studio/talent?kind=model", label: "Models", icon: "star" },
  { href: "/studio/talent", label: "More", icon: "grid" },
];

export default async function StudioHome() {
  const user = await requireUser("filmmaker");
  const org = getOrg(user.orgId!)!;
  const roles = projectsForOrg(user.orgId!).flatMap((p) => charactersForProject(p.id).map((c) => ({ c, p })));
  const openRoles = roles.filter(({ c }) => daysLeft(c.deadline) !== "Closed");
  const apps = roles.flatMap(({ c }) => applicationsForCharacter(c.id).map((a) => ({ a, c })));
  const saved = shortlistedArtistIds(user.id);
  const unread = notificationsFor(user.id).filter((n) => !n.read).length;

  // Each artist's best fit across this house's open roles, strongest first.
  const best = new Map<string, { score: number; role: string; roleId: string }>();
  for (const { c } of openRoles.filter(({ c }) => !c.minorRole)) {
    for (const { artist, match } of rankTalent(c.id)) {
      if ((best.get(artist.id)?.score ?? -1) < match.score) best.set(artist.id, { score: match.score, role: c.name.split(",")[0], roleId: c.id });
    }
  }
  const suggested = listTalent(org).filter((a) => best.has(a.id)).sort((x, y) => best.get(y.id)!.score - best.get(x.id)!.score).slice(0, 8);

  return (
    <div className="rc-rise">
      <section className="relative overflow-hidden rounded-b-3xl md:mt-6 md:rounded-3xl">
        <SunsetScene className="md:hidden" />
        <SunsetScene wide className="hidden md:block" />
        <div className="relative px-4 pb-4 pt-2 md:px-8 md:pb-8 md:pt-8">
          <header className="flex h-14 items-center gap-1 md:hidden">
            <span className="flex-1"><Logo href="/studio" /></span>
            <NotificationBell userId={user.id} initialCount={unread} href="/studio/activity" />
            <Link href="/studio/profile" aria-label="Your profile" className="ml-1"><Avatar name={org.name} size={38} /></Link>
          </header>
          <h1 className="mt-14 text-[34px] font-bold leading-[1.08] text-white md:mt-10 md:text-5xl">
            Find the<br /><span className="text-[#c8c2ff]">perfect talent</span>
          </h1>
          <p className="mt-2 max-w-60 text-[17px] leading-snug text-white md:max-w-sm">For your next film, show or advertisement</p>
          <form action="/studio/talent" role="search" className="relative mt-6 md:max-w-xl">
            <label htmlFor="home-q" className="sr-only">Search artists, skills or location</label>
            <Icon name="search" className="absolute left-5 top-4.5" />
            <input id="home-q" name="q" type="search" enterKeyHint="search" placeholder="Search artists, skills or location" className="h-14 w-full rounded-full bg-white pl-14 pr-5 text-base shadow-float outline-none placeholder:text-muted focus:ring-3 focus:ring-brand/50" />
          </form>
        </div>
      </section>

      <div className="space-y-8 px-4 pt-5 md:px-0 md:pt-8">
        <nav aria-label="Browse artists" className="grid grid-cols-5 gap-1.5 md:max-w-xl">
          {KINDS.map((k) => (
            <Link key={k.label} href={k.href} className="group min-w-0 text-center">
              <span className={`mx-auto flex h-14 w-full max-w-16 items-center justify-center rounded-2xl transition-transform group-hover:-translate-y-0.5 ${k.pink ? "bg-[#f8e0fc] text-[#b321d1]" : "bg-sky text-brand"}`}><Icon name={k.icon} size={27} fill={k.icon === "star"} /></span>
              <span className="mt-1.5 block text-sm font-medium">{k.label}</span>
            </Link>
          ))}
        </nav>

        <section>
          <SectionTitle href="/studio/talent?sort=all">Best fits for your roles</SectionTitle>
          {suggested.length ? (
            <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-4 md:px-0 lg:grid-cols-5">
              {suggested.map((a) => {
                const b = best.get(a.id)!;
                return (
                  <ArtistCard
                    key={a.id}
                    artist={a}
                    saved={saved.includes(a.id)}
                    href={`/studio/artists/${a.id}?character=${b.roleId}`}
                    className="w-36 shrink-0 md:w-auto"
                    meta={<span className="inline-flex items-center gap-1 text-ink"><Icon name="star" size={14} fill className="text-star" />{b.score}% for {b.role}</span>}
                  />
                );
              })}
            </div>
          ) : (
            <Empty>Add a role to a project and the artists who fit it best appear here.</Empty>
          )}
        </section>

        <section>
          <SectionTitle href="/studio/applications" linkText="Review all">Your casting</SectionTitle>
          <div className="grid grid-cols-3 gap-3">
            <Stat icon="slate" value={openRoles.length} label="Open roles" tone="peach" href="/studio/projects" />
            <Stat icon="inbox" value={apps.filter(({ a }) => a.status === "applied").length} label="New applications" tone="sky" href="/studio/applications" />
            <Stat icon="star" value={apps.filter(({ a }) => ["shortlisted", "invited", "audition"].includes(a.status)).length} label="Shortlisted" tone="peach" href="/studio/applications" />
          </div>
        </section>

        <div className="grid gap-8 lg:grid-cols-2">
          <section className="min-w-0">
            <SectionTitle href="/studio/applications">Latest applications</SectionTitle>
            <ul className={`${card} divide-y divide-line overflow-hidden`}>
              {apps
                .sort((x, y) => y.a.createdAt.localeCompare(x.a.createdAt))
                .slice(0, 5)
                .map(({ a, c }) => {
                  const artist = getArtist(a.artistId)!;
                  return (
                    <li key={a.id}>
                      <Link href={`/studio/artists/${a.artistId}?character=${c.id}`} className="flex items-center gap-3 px-3.5 py-3 hover:bg-tint">
                        <ArtistAvatar artist={artist} size={46} />
                        <span className="min-w-0 flex-1">
                          <span className="block font-semibold">{artist.displayName}</span>
                          <span className="block truncate text-sm text-muted">{c.name} · {STATUS_LABEL[a.status]}</span>
                        </span>
                        <MatchPill score={a.matchSnapshot} />
                      </Link>
                    </li>
                  );
                })}
              {!apps.length && <li className="p-4 text-sm text-muted">No applications yet.</li>}
            </ul>
          </section>
          <section className="min-w-0">
            <SectionTitle href="/studio/projects" linkText="All projects">Your roles</SectionTitle>
            <ul className={`${card} divide-y divide-line overflow-hidden`}>
              {roles.map(({ c, p }) => (
                <li key={c.id}>
                  <Link href={`/studio/talent?character=${c.id}`} className="flex items-center gap-3 px-3.5 py-3 hover:bg-tint">
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold">{c.name}</span>
                      <span className="block text-sm text-muted">{p.title} · {applicationsForCharacter(c.id).length} applied · {daysLeft(c.deadline)}</span>
                    </span>
                    <Icon name="chevron" size={18} className="text-muted" />
                  </Link>
                </li>
              ))}
              {!roles.length && <li className="p-4 text-sm text-muted">No roles yet.</li>}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
