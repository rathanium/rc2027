import type { DiscoverCard } from "@/lib/discover";

// Fine film grain, drawn once as an SVG data URI.
const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .5 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.35'/%3E%3C/svg%3E\")";

/** One full-screen Discover page. Placeholder art stands in until real photos and posters are uploaded. */
export function Slide({ card }: { card: DiscoverCard }) {
  const { from, to, glow, motif } = card.art;
  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: `radial-gradient(120% 70% at 70% 22%, ${glow}55 0%, transparent 55%), linear-gradient(165deg, ${to} 0%, ${from} 78%)` }}>
      {card.imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={card.imageUrl} alt={card.title} draggable={false} className="absolute inset-0 h-full w-full object-cover" />
      ) : (
        motif === "portrait" && <Portrait card={card} />
      )}
      {motif === "poster" && <PosterArt card={card} />}
      {motif === "slate" && <SlateArt card={card} />}

      {!card.imageUrl && <div className="pointer-events-none absolute inset-0 mix-blend-overlay" style={{ backgroundImage: GRAIN }} />}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />

      {/* caption */}
      <div className="absolute inset-x-0 bottom-0 px-4 pb-6">
        {card.badge && <span className="mb-2 inline-block rounded-sm bg-gold/90 px-1.5 py-0.5 font-display text-[11px] font-bold uppercase tracking-[0.18em] text-black">{card.badge}</span>}
        <div className="flex items-center gap-1.5">
          <h2 className="font-display text-2xl font-semibold leading-tight text-white">{card.title}</h2>
          {card.verified && (
            <svg width="16" height="16" viewBox="0 0 24 24" aria-label="Verified" className="shrink-0">
              <circle cx="12" cy="12" r="10" fill="#fff" />
              <path d="M7.5 12.5l3 3 6-6.5" fill="none" stroke="#000" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
          {card.fit !== undefined && <span className="ml-1 rounded bg-coral px-1.5 py-0.5 font-display text-xs font-bold text-white">{card.fit}% fit</span>}
        </div>
        <p className="mt-0.5 font-display text-[11px] font-semibold uppercase tracking-[0.2em] text-white/70">{card.label}</p>
      </div>
    </div>
  );
}

function Portrait({ card }: { card: DiscoverCard }) {
  const { from, glow } = card.art;
  const gid = `p-${card.id}`;
  return (
    <svg className="absolute inset-0 h-full w-full" viewBox="0 0 390 844" preserveAspectRatio="xMidYMax slice" aria-hidden>
      <defs>
        <linearGradient id={`${gid}-body`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={from} stopOpacity=".55" />
          <stop offset="1" stopColor="#000" stopOpacity=".95" />
        </linearGradient>
        <linearGradient id={`${gid}-rim`} x1="1" y1="0" x2="0" y2="0">
          <stop offset="0" stopColor={glow} stopOpacity=".9" />
          <stop offset=".35" stopColor={glow} stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* head and shoulders silhouette with rim light */}
      <g>
        <path d="M195 250c-52 0-86 42-86 100 0 44 20 82 48 100l-6 46c-70 14-140 48-160 120v240h408V616c-20-72-90-106-160-120l-6-46c28-18 48-56 48-100 0-58-34-100-86-100z" fill={`url(#${gid}-body)`} />
        <path d="M195 250c-52 0-86 42-86 100 0 44 20 82 48 100l-6 46c-70 14-140 48-160 120v240h408V616c-20-72-90-106-160-120l-6-46c28-18 48-56 48-100 0-58-34-100-86-100z" fill={`url(#${gid}-rim)`} opacity=".55" />
      </g>
      <text x="195" y="372" textAnchor="middle" fontFamily="Rajdhani, sans-serif" fontWeight="700" fontSize="64" fill={glow} fillOpacity=".22" letterSpacing="6">
        {card.initials}
      </text>
    </svg>
  );
}

function PosterArt({ card }: { card: DiscoverCard }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center px-8 text-center">
      <div className="absolute inset-5 border border-gold/45" />
      <div className="absolute inset-7 border border-gold/20" />
      <p className="font-display text-xs font-bold uppercase tracking-[0.5em] text-gold/85">Poster release</p>
      {card.titleKn && <p className="mt-6 text-6xl font-bold leading-tight text-white drop-shadow-[0_4px_24px_rgba(0,0,0,.6)]">{card.titleKn}</p>}
      <p className="mt-3 font-display text-2xl font-bold uppercase tracking-[0.45em] text-white/90">{card.title}</p>
      <div className="mt-6 h-px w-24 bg-gold/60" />
      <p className="mt-4 font-display text-sm uppercase tracking-[0.3em] text-white/70">{card.label}</p>
    </div>
  );
}

function SlateArt({ card }: { card: DiscoverCard }) {
  return (
    <div className="absolute inset-0 flex flex-col justify-center px-8">
      <svg viewBox="0 0 120 90" className="mb-8 w-28 text-gold/80" aria-hidden>
        <g fill="none" stroke="currentColor" strokeWidth="3">
          <rect x="6" y="34" width="108" height="50" rx="3" />
          <path d="M6 34l8-24 104 0-6 24" />
          <path d="M30 10l-10 24M58 10l-10 24M86 10l-10 24" />
        </g>
      </svg>
      <p className="font-display text-sm font-bold uppercase tracking-[0.45em] text-gold">Casting call</p>
      <p className="mt-3 font-display text-5xl font-bold uppercase leading-[0.95] text-white">{card.title.split(",")[0]}</p>
      {card.title.includes(",") && <p className="mt-2 font-display text-xl uppercase tracking-[0.2em] text-white/75">{card.title.split(",").slice(1).join(",").trim()}</p>}
      {card.titleKn && <p className="mt-6 text-2xl text-white/80">{card.titleKn}</p>}
    </div>
  );
}
