// The artist profile: full-width photo, three key facts, then About, Portfolio, Skills
// and Experience. The artist's own page and the filmmaker's view share it.
import { PROJECT_TYPE_LABEL, duration, formatDate } from "@/lib/format";
import { ageOn, cmToFeet } from "@/lib/matching";
import { talentTitles } from "@/lib/talent-search";
import type { ArtistProfile, Media } from "@/lib/types";
import { ArtistPhoto, StageArt } from "./art";
import { Icon } from "./icons";
import { Tabs } from "./tabs";
import { Empty, Fact } from "./ui";

export function ArtistHero({ artist: a, photo, top, children }: { artist: ArtistProfile; photo?: string; top?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="relative overflow-hidden text-white">
      <ArtistPhoto artist={a} url={photo} eager className="block aspect-[4/4.6] max-h-[72dvh] w-full" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 via-55% to-black/30" />
      <div className="absolute inset-x-0 top-0 flex items-center justify-between p-3">{top}</div>
      <div className="absolute inset-x-0 bottom-0 space-y-1 px-5 pb-10">
        <h1 className="text-3xl font-bold leading-tight">{a.displayName}</h1>
        {a.displayNameKn && <p className="text-white/85">{a.displayNameKn}</p>}
        <p className="font-medium text-white/95">{talentTitles(a).join(" • ")}</p>
        {children}
      </div>
    </div>
  );
}

export function ArtistFacts({ artist: a }: { artist: ArtistProfile }) {
  return (
    <div className="grid grid-cols-3 divide-x divide-line">
      <Fact icon="height" note={`${Math.round(a.heightCm)} cm`}>{cmToFeet(a.heightCm)}</Fact>
      <Fact icon="calendar" note={a.experienceLevel === "experienced" ? "Experienced" : "Fresher"}>{ageOn(a.dateOfBirth)} yrs</Fact>
      <Fact icon="pin" note={a.willingToTravel ? "Will travel" : a.state}>{a.city}</Fact>
    </div>
  );
}

/** Splits "Manjina Mane (TV serial, supporting)" into a title and its detail. */
const splitCredit = (c: string) => {
  const m = c.match(/^(.*?)\s*\((.*)\)$/);
  return m ? { title: m[1], detail: m[2].charAt(0).toUpperCase() + m[2].slice(1) } : { title: c, detail: undefined };
};

const Chip = ({ children, note }: { children: React.ReactNode; note?: string }) => (
  <li className="rounded-full border border-line bg-tint px-4 py-2 text-[15px] font-medium">
    {children}
    {note && <span className="font-normal text-muted"> · {note}</span>}
  </li>
);

export function ArtistTabs({ artist: a, media, own = false }: { artist: ArtistProfile; media: Media[]; own?: boolean }) {
  const photos = media.filter((m) => m.kind === "photo");
  const videos = media.filter((m) => m.kind !== "photo");
  const details: [string, string][] = [
    ["Body type", a.bodyType],
    ["Appearance", a.appearanceTags.join(", ")],
    ["Based in", `${a.city}, ${a.state}`],
    ["Travel", a.willingToTravel ? "Willing to travel" : "Prefers local work"],
    ["Available", a.availableFrom ? (a.availableFrom <= new Date().toISOString().slice(0, 10) ? "Now" : `From ${formatDate(a.availableFrom)}`) : ""],
    ["Interested in", a.categories.map((c) => PROJECT_TYPE_LABEL[c]).join(", ")],
  ];
  const privateTag = (m: Media) => m.private && <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-black/60 px-2 py-0.5 text-xs text-white"><Icon name="lock" size={12} /> Private</span>;

  return (
    <Tabs
      tabs={[
        {
          id: "about",
          label: "About",
          content: (
            <div className="space-y-5">
              <section>
                <h2 className="mb-1 text-lg font-bold">About me</h2>
                <p className="leading-relaxed text-[#33365f]">{a.bio ?? (own ? "Add a short introduction so casting teams know who you are." : `${a.displayName.split(" ")[0]} has not written an introduction yet.`)}</p>
              </section>
              <dl className="divide-y divide-line text-[15px]">
                {details.filter(([, v]) => v).map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-6 py-3"><dt className="text-muted">{k}</dt><dd className="text-right font-medium first-letter:capitalize">{v}</dd></div>
                ))}
              </dl>
            </div>
          ),
        },
        {
          id: "portfolio",
          label: "Portfolio",
          content: media.length ? (
            <div className="space-y-6">
              {photos.length > 0 && (
                <section>
                  <h2 className="mb-3 text-lg font-bold">Portfolio photos</h2>
                  <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {photos.map((m) => (
                      <li key={m.id} className="relative overflow-hidden rounded-2xl bg-tint">
                        {m.url ? (
                          <a href={m.url} target="_blank" rel="noreferrer" aria-label={`Open ${m.title}`}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={m.url} alt={m.title} loading="lazy" className="aspect-[4/5] w-full object-cover object-[50%_20%]" />
                          </a>
                        ) : (
                          <p className="flex aspect-[4/5] items-end p-3 text-sm font-medium">{m.title}</p>
                        )}
                        {privateTag(m)}
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              {videos.length > 0 && (
                <section>
                  <h2 className="mb-3 text-lg font-bold">Showreel & more</h2>
                  <ul className="grid grid-cols-2 gap-3">
                    {videos.map((m) => (
                      <li key={m.id} className="relative flex aspect-[6/5] flex-col justify-end overflow-hidden rounded-2xl p-3 text-white">
                        {m.url ? (
                          <video src={m.url} controls preload="metadata" className="absolute inset-0 h-full w-full object-cover" />
                        ) : (
                          <>
                            <StageArt seed={m.id} />
                            <span className="absolute inset-0 bg-gradient-to-t from-black/65 to-transparent" />
                          </>
                        )}
                        {privateTag(m)}
                        <span className="pointer-events-none relative text-[15px] font-semibold leading-tight">{m.title}</span>
                        {m.durationSec && <span className="pointer-events-none relative text-sm text-white/85">{duration(m.durationSec)}</span>}
                      </li>
                    ))}
                  </ul>
                  {videos.some((m) => !m.url) && <p className="mt-3 text-sm text-muted">Sample titles only. Videos will play here once uploads are connected.</p>}
                </section>
              )}
            </div>
          ) : (
            <Empty>{own ? "Your portfolio is empty." : "No public portfolio items yet."}</Empty>
          ),
        },
        {
          id: "skills",
          label: "Skills",
          content: (
            <div className="space-y-6">
              <section>
                <h2 className="mb-3 text-lg font-bold">Skills & abilities</h2>
                {a.skills.length ? <ul className="flex flex-wrap gap-2.5">{a.skills.map((s) => <Chip key={s}>{s}</Chip>)}</ul> : <p className="text-muted">None listed yet.</p>}
              </section>
              <section>
                <h2 className="mb-3 text-lg font-bold">Languages</h2>
                <ul className="flex flex-wrap gap-2.5">{a.languages.map((l) => <Chip key={l.language} note={l.proficiency}>{l.language}</Chip>)}</ul>
              </section>
            </div>
          ),
        },
        {
          id: "experience",
          label: "Experience",
          content: a.credits.length ? (
            <ul className="divide-y divide-line">
              {a.credits.map((c) => {
                const { title, detail } = splitCredit(c);
                return (
                  <li key={c} className="flex items-center gap-4 py-3 first:pt-0">
                    <span className="relative h-16 w-24 shrink-0 overflow-hidden rounded-xl"><StageArt seed={c} /></span>
                    <span><span className="block font-semibold">{title}</span>{detail && <span className="block text-sm text-muted">{detail}</span>}</span>
                  </li>
                );
              })}
            </ul>
          ) : (
            <Empty>{a.experienceLevel === "fresher" ? "Fresher. No credits yet." : "No credits listed yet."}</Empty>
          ),
        },
      ]}
    />
  );
}
