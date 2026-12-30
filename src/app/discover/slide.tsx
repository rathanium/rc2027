import { ClapperScene } from "@/components/art";
import { Verified } from "@/components/ui";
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
        {card.badge && <span className="mb-2 inline-block rounded-full bg-lilac px-3 py-1 text-sm font-semibold text-[#4a22b8]">{card.badge}</span>}
        <div className="flex items-center gap-1.5">
          <h2 className="text-[26px] font-bold leading-tight text-white">{card.title}</h2>
          {card.verified && (
            <Verified size={20} />
          )}
          {card.fit !== undefined && <span className="ml-1 rounded-full bg-brand px-2.5 py-0.5 text-sm font-semibold text-white">{card.fit}% fit</span>}
        </div>
        <p className="mt-1 text-[15px] text-white/85">{card.label}</p>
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
      <text x="195" y="372" textAnchor="middle" fontFamily="inherit" fontWeight="700" fontSize="64" fill={glow} fillOpacity=".22" letterSpacing="6">
        {card.initials}
      </text>
    </svg>
  );
}

function PosterArt({ card }: { card: DiscoverCard }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center px-8 text-center">
      {card.titleKn && <p className="mt-6 text-6xl font-bold leading-tight text-white drop-shadow-[0_4px_24px_rgba(0,0,0,.6)]">{card.titleKn}</p>}
      <p className="mt-3 text-2xl font-semibold text-white/90">{card.title}</p>
    </div>
  );
}

function SlateArt({ card }: { card: DiscoverCard }) {
  return (
    <div className="absolute inset-0">
      <div className="absolute inset-x-0 top-0 h-3/5">
        <ClapperScene project={{ id: card.id, posterTone: card.art.to }} />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0c0a1c] to-transparent to-45%" />
      </div>
      <div className="absolute inset-x-0 top-3/5 bottom-0 bg-[#0c0a1c]" />
      <p className="absolute inset-x-4 top-[56%] text-5xl font-bold leading-none text-white">{card.title.split(",")[0]}</p>
    </div>
  );
}
