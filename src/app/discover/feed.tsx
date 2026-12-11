"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { likeDiscoverPost, signOut } from "@/app/actions";
import type { DiscoverCard } from "@/lib/discover";
import { Slide } from "./slide";

type Dir = 1 | -1;
interface Flip {
  dir: Dir;
  p: number; // 0..1 progress of the fold
  edge: boolean; // no page that way: the fold only lifts a little and falls back
}

const FLIP_MS = 520;
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

/**
 * Full-screen Discover feed. Swiping up or down folds the page along its middle,
 * like turning a page in a magazine app: the bottom half lifts and turns over to
 * become the top half of the next page.
 */
export function DiscoverFeed({
  cards: initial,
  user,
  menu,
  searchHref,
  postHref,
  unread,
}: {
  cards: DiscoverCard[];
  user: { name: string; role: string };
  menu: { href: string; label: string }[];
  searchHref: string;
  postHref?: string;
  unread: number;
}) {
  const [cards, setCards] = useState(initial);
  const [index, setIndex] = useState(0);
  const [flip, setFlip] = useState<Flip | null>(null);
  const [railOpen, setRailOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState<{ text: string; key: number } | null>(null);
  const [burst, setBurst] = useState(0);
  const [, startTransition] = useTransition();

  const stage = useRef<HTMLDivElement>(null);
  const drag = useRef<{ y: number; t: number; lastY: number; lastT: number; moved: boolean } | null>(null);
  const anim = useRef<number | null>(null);
  const flipRef = useRef<Flip | null>(null);
  const lastTap = useRef(0);
  const wheelLock = useRef(0);

  const card = cards[index];
  const setFlipBoth = (f: Flip | null) => {
    flipRef.current = f;
    setFlip(f);
  };

  const showToast = useCallback((text: string) => {
    setToast({ text, key: Date.now() });
  }, []);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  const reduceMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /** Animate the fold from its current progress to `to` (0 = back, 1 = turned). */
  const runTo = useCallback(
    (to: 0 | 1, dir: Dir, edge: boolean) => {
      if (anim.current) cancelAnimationFrame(anim.current);
      const from = flipRef.current?.p ?? 0;
      const finish = () => {
        anim.current = null;
        setFlipBoth(null);
        if (to === 1 && !edge) {
          setIndex((i) => i + dir);
          setRailOpen(false);
          setSheetOpen(false);
        }
      };
      if (reduceMotion()) return finish();
      const dur = Math.max(140, FLIP_MS * Math.abs(to - from));
      const start = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / dur);
        setFlipBoth({ dir, edge, p: from + (to - from) * easeOut(t) });
        if (t < 1) anim.current = requestAnimationFrame(step);
        else finish();
      };
      anim.current = requestAnimationFrame(step);
    },
    [],
  );

  const go = useCallback(
    (dir: Dir) => {
      if (anim.current || sheetOpen || menuOpen) return;
      const edge = index + dir < 0 || index + dir >= cards.length;
      if (edge) {
        // lift a little and fall back, so the end of the feed is felt
        setFlipBoth({ dir, edge: true, p: 0 });
        if (reduceMotion()) return setFlipBoth(null);
        const start = performance.now();
        const step = (now: number) => {
          const t = Math.min(1, (now - start) / 420);
          setFlipBoth({ dir, edge: true, p: Math.sin(t * Math.PI) * 0.12 });
          if (t < 1) anim.current = requestAnimationFrame(step);
          else {
            anim.current = null;
            setFlipBoth(null);
          }
        };
        anim.current = requestAnimationFrame(step);
        return;
      }
      setFlipBoth({ dir, edge: false, p: 0 });
      runTo(1, dir, false);
    },
    [cards.length, index, menuOpen, runTo, sheetOpen],
  );

  // keyboard and mouse wheel
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest("input, textarea, select")) return;
      if (e.key === "Escape") {
        setSheetOpen(false);
        setMenuOpen(false);
        setRailOpen(false);
      }
      if (["ArrowDown", "PageDown", " "].includes(e.key)) {
        e.preventDefault();
        go(1);
      }
      if (["ArrowUp", "PageUp"].includes(e.key)) {
        e.preventDefault();
        go(-1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  const onWheel = (e: React.WheelEvent) => {
    if (sheetOpen || menuOpen) return;
    const now = Date.now();
    if (now < wheelLock.current || Math.abs(e.deltaY) < 24) return;
    wheelLock.current = now + FLIP_MS + 120;
    go(e.deltaY > 0 ? 1 : -1);
  };

  // drag: the fold follows the finger
  const onPointerDown = (e: React.PointerEvent) => {
    if (anim.current || sheetOpen || menuOpen) return;
    if ((e.target as HTMLElement).closest("a, button")) return;
    drag.current = { y: e.clientY, t: e.timeStamp, lastY: e.clientY, lastT: e.timeStamp, moved: false };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dy = e.clientY - d.y;
    if (!d.moved && Math.abs(dy) < 8) return;
    d.moved = true;
    d.lastY = e.clientY;
    d.lastT = e.timeStamp;
    const dir: Dir = dy < 0 ? 1 : -1;
    const edge = index + dir < 0 || index + dir >= cards.length;
    const h = stage.current?.clientHeight ?? 700;
    let p = Math.min(1, Math.abs(dy) / (h * 0.75));
    if (edge) p = Math.min(0.14, p * 0.3);
    setFlipBoth({ dir, edge, p });
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    if (!d.moved) return onTap(e);
    const f = flipRef.current;
    if (!f) return;
    const v = Math.abs(e.clientY - d.y) / Math.max(1, e.timeStamp - d.t); // px per ms
    const commit = !f.edge && (f.p > 0.3 || v > 0.6);
    runTo(commit ? 1 : 0, f.dir, f.edge);
  };

  // double-tap to like
  const onTap = (e: React.PointerEvent) => {
    const now = e.timeStamp;
    if (now - lastTap.current < 300) {
      lastTap.current = 0;
      if (card && !card.liked) toggleLike();
      setBurst((b) => b + 1);
    } else {
      lastTap.current = now;
      if (railOpen && e.pointerType !== "mouse") setRailOpen(false);
    }
  };

  const toggleLike = () => {
    if (!card) return;
    const liked = !card.liked;
    setCards((cs) => cs.map((c) => (c.id === card.id ? { ...c, liked, likes: c.likes + (liked ? 1 : -1) } : c)));
    if (liked) showToast(`You liked ${card.title}`);
    startTransition(async () => {
      const serverLiked = await likeDiscoverPost(card.id);
      if (serverLiked !== liked) setCards((cs) => cs.map((c) => (c.id === card.id ? { ...c, liked: serverLiked, likes: c.likes + (serverLiked ? 1 : -1) } : c)));
    });
  };

  const share = async () => {
    if (!card) return;
    const url = `${location.origin}/discover`;
    try {
      if (navigator.share) await navigator.share({ title: card.title, text: `${card.title} on ReelChair`, url });
      else {
        await navigator.clipboard.writeText(url);
        showToast("Link copied");
      }
    } catch {
      /* share sheet closed */
    }
  };

  if (!card) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-black p-8 text-center text-white">
        <p className="font-display text-2xl font-bold uppercase tracking-widest text-gold">Nothing on Discover yet</p>
        <p className="max-w-xs text-sm text-white/70">Photos, profile spotlights, casting calls and poster releases appear here when people choose to show them.</p>
        {postHref && <Link href={postHref} className="rounded bg-coral px-5 py-3 font-display font-bold uppercase tracking-wider">Add yours</Link>}
        <Link href={menu[0]?.href ?? "/"} className="text-sm text-white/70 underline">Go to {menu[0]?.label ?? "home"}</Link>
      </div>
    );
  }

  const next = flip && !flip.edge ? cards[index + flip.dir] : undefined;
  const angle = flip ? flip.p * 180 : 0;

  return (
    <div className="fixed inset-0 bg-black text-white">
      <div
        ref={stage}
        className="relative mx-auto h-full max-w-xl touch-none select-none overflow-hidden [perspective:2400px]"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => {
          drag.current = null;
          if (flipRef.current) runTo(0, flipRef.current.dir, flipRef.current.edge);
        }}
        onWheel={onWheel}
        aria-roledescription="carousel"
        aria-label="Discover"
      >
        {!flip ? (
          <div className="absolute inset-0" aria-live="polite">
            <Slide card={card} />
          </div>
        ) : (
          <FoldLayers current={card} next={next} dir={flip.dir} angle={angle} edge={flip.edge} />
        )}

        {/* page position */}
        <div className="pointer-events-none absolute right-1 top-1/2 h-24 w-0.5 -translate-y-1/2 rounded bg-white/15" aria-hidden>
          <div className="absolute inset-x-0 rounded bg-white/70 transition-all duration-300" style={{ top: `${(index / Math.max(1, cards.length)) * 100}%`, height: `${100 / Math.max(1, cards.length)}%` }} />
        </div>

        {/* top bar */}
        <div className="absolute inset-x-0 top-0 z-20 flex items-center gap-1 bg-gradient-to-b from-black/55 to-transparent px-2 pb-6 pt-2">
          <button onClick={() => setMenuOpen(true)} aria-label="Menu" className="relative flex h-11 w-11 items-center justify-center">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M4 7h16M4 12h11M4 17h7" /></svg>
            {unread > 0 && <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-coral" aria-hidden />}
          </button>
          <span className="flex-1 font-display text-lg font-bold uppercase tracking-[0.2em] text-white/90">Discover</span>
          <Link href={searchHref} aria-label="Search" className="flex h-11 w-11 items-center justify-center">
            <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden><circle cx="10" cy="10" r="6.5" /><path d="M15 15l6 6" /></svg>
          </Link>
          <button onClick={() => setRailOpen((o) => !o)} aria-label={railOpen ? "Close actions" : "Open actions"} aria-expanded={railOpen} className="flex h-11 w-11 items-center justify-center">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden className={`transition-transform duration-300 ${railOpen ? "rotate-45" : ""}`}><path d="M12 5v14M5 12h14" /></svg>
          </button>
        </div>

        {/* action rail */}
        <div className={`absolute right-2 top-16 z-20 flex flex-col items-end gap-3 ${railOpen ? "" : "pointer-events-none"}`}>
          {[
            { label: "Details", onClick: () => setSheetOpen(true), icon: <path d="M12 8h.01M11 12h1v5h1M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z" />, count: undefined as number | undefined, active: false },
            { label: card.liked ? "Liked" : "Like", onClick: toggleLike, icon: <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />, count: card.likes, active: card.liked },
            { label: "Share", onClick: share, icon: <path d="M12 4v11M7 9l5-5 5 5M5 14v5h14v-5" />, count: undefined, active: false },
          ].map((a, i) => (
            <button
              key={a.label}
              onClick={a.onClick}
              tabIndex={railOpen ? 0 : -1}
              className="flex items-center gap-2 transition-all duration-300"
              style={{ opacity: railOpen ? 1 : 0, transform: railOpen ? "translateX(0)" : "translateX(24px)", transitionDelay: railOpen ? `${i * 50}ms` : "0ms" }}
            >
              <span className="rounded-sm bg-white px-2 py-0.5 text-xs font-medium text-black shadow">{a.label}</span>
              <span className="flex flex-col items-center">
                <span className={`flex h-9 w-9 items-center justify-center rounded-full backdrop-blur ${a.active ? "bg-heart text-white" : "bg-black/45 text-white"}`}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill={a.active ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{a.icon}</svg>
                </span>
                {a.count !== undefined && <span className="mt-0.5 text-[10px] text-white/85">{a.count}</span>}
              </span>
            </button>
          ))}
          {card.link && (
            <Link
              href={card.link.href}
              tabIndex={railOpen ? 0 : -1}
              className="rounded bg-coral px-3 py-2 font-display text-sm font-bold uppercase tracking-wider text-white shadow transition-all duration-300"
              style={{ opacity: railOpen ? 1 : 0, transform: railOpen ? "translateX(0)" : "translateX(24px)", transitionDelay: railOpen ? "150ms" : "0ms" }}
            >
              {card.link.label}
            </Link>
          )}
        </div>

        {/* double-tap heart */}
        {burst > 0 && (
          <svg key={burst} className="rc-heart-burst pointer-events-none absolute left-1/2 top-1/2 z-10 -ml-14 -mt-14 text-heart drop-shadow-lg" width="112" height="112" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />
          </svg>
        )}

        {/* hint on first card */}
        {index === 0 && !flip && cards.length > 1 && (
          <div className="rc-swipe-hint pointer-events-none absolute inset-x-0 bottom-28 z-10 flex flex-col items-center text-xs uppercase tracking-[0.25em] text-white/70" aria-hidden>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 15l6-6 6 6" /></svg>
            Swipe up
          </div>
        )}

        {/* toast */}
        {toast && (
          <div key={toast.key} role="status" className="rc-toast absolute inset-x-0 bottom-8 z-30 flex justify-center px-6">
            <span className="rounded-full bg-[#2d2c2b]/95 px-5 py-2.5 text-sm text-white shadow-lg">{toast.text}</span>
          </div>
        )}

        {/* details sheet */}
        <div className={`absolute inset-0 z-30 bg-black/50 transition-opacity duration-300 ${sheetOpen ? "opacity-100" : "pointer-events-none opacity-0"}`} onClick={() => setSheetOpen(false)} aria-hidden={!sheetOpen} />
        <section
          role="dialog"
          aria-modal="true"
          aria-label={`${card.title} details`}
          aria-hidden={!sheetOpen}
          className={`absolute inset-x-0 bottom-0 z-40 max-h-[75%] overflow-y-auto rounded-t-2xl bg-paper p-5 pb-8 text-ink shadow-2xl transition-transform duration-300 ease-out ${sheetOpen ? "translate-y-0" : "translate-y-full"}`}
        >
          <div className="mx-auto mb-4 h-1 w-10 rounded bg-line" />
          {card.badge && <p className="font-display text-xs font-bold uppercase tracking-[0.2em] text-coral">{card.badge}</p>}
          <h2 className="font-display text-2xl font-bold uppercase leading-tight">{card.title}</h2>
          {card.titleKn && <p className="text-muted">{card.titleKn}</p>}
          <p className="mt-1 text-sm text-muted">{card.label}</p>
          {card.fit !== undefined && <p className="mt-2 inline-block rounded bg-coral px-2 py-0.5 font-display text-sm font-bold text-white">{card.fit}% fit for you</p>}
          {card.description && <p className="mt-3 text-[15px] leading-relaxed">{card.description}</p>}
          <dl className="mt-4 divide-y divide-line border-y border-line">
            {card.facts.map((f) => (
              <div key={f.label} className="flex gap-4 py-2.5 text-sm">
                <dt className="w-24 shrink-0 font-display font-bold uppercase tracking-wider text-muted">{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-5 flex gap-2">
            {card.link && <Link href={card.link.href} className="flex-1 rounded bg-coral py-3 text-center font-display font-bold uppercase tracking-wider text-white">{card.link.label}</Link>}
            <button onClick={() => setSheetOpen(false)} tabIndex={sheetOpen ? 0 : -1} className="flex-1 rounded border border-line py-3 font-display font-bold uppercase tracking-wider">Close</button>
          </div>
        </section>

        {/* menu drawer */}
        <div className={`absolute inset-0 z-40 bg-black/50 transition-opacity duration-300 ${menuOpen ? "opacity-100" : "pointer-events-none opacity-0"}`} onClick={() => setMenuOpen(false)} aria-hidden={!menuOpen} />
        <nav aria-label="Menu" aria-hidden={!menuOpen} className={`absolute inset-y-0 left-0 z-50 flex w-72 max-w-[80%] flex-col bg-[#fbf7f6] text-ink shadow-2xl transition-transform duration-300 ease-out ${menuOpen ? "translate-x-0" : "-translate-x-full"}`}>
          <div className="bg-black px-5 pb-5 pt-8 text-white">
            <p className="font-display text-2xl font-bold tracking-wide">ReelChair</p>
            <p className="mt-1 text-sm text-white/70">{user.name}</p>
          </div>
          <Link href="/discover" onClick={() => setMenuOpen(false)} tabIndex={menuOpen ? 0 : -1} className="border-b border-line px-5 py-3.5 font-display font-bold uppercase tracking-wider text-coral">Discover</Link>
          {menu.map((m) => (
            <Link key={m.href} href={m.href} tabIndex={menuOpen ? 0 : -1} className="flex items-center justify-between border-b border-line px-5 py-3.5 font-display font-bold uppercase tracking-wider">
              {m.label}
              {m.label === "Activity" && unread > 0 && <span className="rounded-full bg-coral px-1.5 text-xs text-white">{unread}</span>}
            </Link>
          ))}
          {postHref && (
            <Link href={postHref} tabIndex={menuOpen ? 0 : -1} className="border-b border-line px-5 py-3.5 font-display font-bold uppercase tracking-wider text-bronze">
              Show yours on Discover
            </Link>
          )}
          <form action={signOut} className="mt-auto p-5">
            <button tabIndex={menuOpen ? 0 : -1} className="text-sm text-muted underline">Sign out</button>
          </form>
        </nav>
      </div>
    </div>
  );
}

/** Half of a page: the top or bottom 50% of a full slide. */
function Half({ card, half, className = "", style, children }: { card?: DiscoverCard; half: "top" | "bottom"; className?: string; style?: React.CSSProperties; children?: React.ReactNode }) {
  return (
    <div className={`absolute inset-x-0 h-1/2 overflow-hidden ${half === "top" ? "top-0" : "top-1/2"} ${className}`} style={style}>
      <div className="absolute inset-x-0 h-[200%]" style={{ top: half === "top" ? 0 : "-100%" }}>
        {card ? <Slide card={card} /> : <div className="h-full bg-black" />}
      </div>
      {children}
    </div>
  );
}

/**
 * The fold. Forward (dir 1): the current page's bottom half turns up around the
 * middle line; its back is the next page's top half. Backward (dir -1) mirrors it.
 */
function FoldLayers({ current, next, dir, angle, edge }: { current: DiscoverCard; next?: DiscoverCard; dir: Dir; angle: number; edge: boolean }) {
  const p = angle / 180;
  const firstHalf = p < 0.5;
  const shade = (v: number) => ({ background: `rgba(0,0,0,${Math.max(0, Math.min(0.75, v))})` });
  const target = edge ? undefined : next;

  if (dir === 1) {
    return (
      <div className="absolute inset-0 [transform-style:preserve-3d]">
        {/* still: current top, next bottom (revealed) */}
        <Half card={current} half="top">
          <div className="absolute inset-0" style={shade(firstHalf ? 0 : (p - 0.5) * 0.9)} />
        </Half>
        <Half card={target ?? current} half="bottom">
          <div className="absolute inset-0" style={shade((1 - p) * 0.7)} />
        </Half>
        {/* flap */}
        <div className="absolute inset-x-0 top-1/2 h-1/2 [transform-style:preserve-3d]" style={{ transformOrigin: "50% 0", transform: `rotateX(${angle}deg)` }}>
          <div className="absolute inset-0 overflow-hidden [backface-visibility:hidden]">
            <div className="absolute inset-x-0 h-[200%]" style={{ top: "-100%" }}>
              <Slide card={current} />
            </div>
            <div className="absolute inset-0" style={shade(p * 1.1)} />
          </div>
          <div className="absolute inset-0 overflow-hidden [backface-visibility:hidden]" style={{ transform: "rotateX(180deg)" }}>
            <div className="absolute inset-x-0 h-[200%] top-0">{target ? <Slide card={target} /> : <div className="h-full bg-black" />}</div>
            <div className="absolute inset-0" style={shade((1 - p) * 1.1)} />
          </div>
        </div>
        <div className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-black/40" />
      </div>
    );
  }

  return (
    <div className="absolute inset-0 [transform-style:preserve-3d]">
      {/* still: previous top (revealed), current bottom */}
      <Half card={target ?? current} half="top">
        <div className="absolute inset-0" style={shade((1 - p) * 0.7)} />
      </Half>
      <Half card={current} half="bottom">
        <div className="absolute inset-0" style={shade(firstHalf ? 0 : (p - 0.5) * 0.9)} />
      </Half>
      {/* flap */}
      <div className="absolute inset-x-0 top-0 h-1/2 [transform-style:preserve-3d]" style={{ transformOrigin: "50% 100%", transform: `rotateX(${-angle}deg)` }}>
        <div className="absolute inset-0 overflow-hidden [backface-visibility:hidden]">
          <div className="absolute inset-x-0 h-[200%] top-0">
            <Slide card={current} />
          </div>
          <div className="absolute inset-0" style={shade(p * 1.1)} />
        </div>
        <div className="absolute inset-0 overflow-hidden [backface-visibility:hidden]" style={{ transform: "rotateX(180deg)" }}>
          <div className="absolute inset-x-0 h-[200%]" style={{ top: "-100%" }}>{target ? <Slide card={target} /> : <div className="h-full bg-black" />}</div>
          <div className="absolute inset-0" style={shade((1 - p) * 1.1)} />
        </div>
      </div>
      <div className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-black/40" />
    </div>
  );
}
