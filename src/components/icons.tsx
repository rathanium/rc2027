// One icon set for the whole app: 24px grid, rounded strokes, drawn in the text colour.
const PATHS = {
  home: "M4 11.2 12 4.5l8 6.7V19a1.5 1.5 0 0 1-1.5 1.5H15v-5.5H9v5.5H5.5A1.5 1.5 0 0 1 4 19z",
  search: "M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.3 15.3 20.5 20.5",
  compass: "M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM15.6 8.4l-2 5.2-5.2 2 2-5.2z",
  plus: "M12 5v14M5 12h14",
  user: "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4.5 20.5c.6-3.7 3.6-5.5 7.5-5.5s6.9 1.8 7.5 5.5z",
  slate: "M4 10h16v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19zM4 10l-.6-3.2L18.7 3.6l.7 3.2zM8 9l2-3.7M13 8l2-3.7",
  inbox: "M4 13.5 6.5 5h11l2.5 8.5V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zM4 13.5h4.5a3.5 3.5 0 0 0 7 0H20",
  bell: "M6 9.5a6 6 0 1 1 12 0c0 5.5 2.5 7.5 2.5 7.5h-17S6 15 6 9.5zM10 20.3a2.2 2.2 0 0 0 4 0",
  heart: "M12 20s-7.5-4.6-7.5-10.3A4.2 4.2 0 0 1 12 7.2a4.2 4.2 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z",
  bookmark: "M6.5 4h11v16.5L12 16.3l-5.5 4.2z",
  share: "M12 15V4M8 7.5 12 3.7l4 3.8M7 11H5v9.5h14V11h-2",
  back: "M19 12H5M11 5.5 4.5 12l6.5 6.5",
  chevron: "M9 5.5 15.5 12 9 18.5",
  down: "M6 9.5l6 6 6-6",
  sliders: "M4 7h9M18 7h2M4 17h2M11 17h9M15.5 4.7a2.3 2.3 0 1 0 0 4.6 2.3 2.3 0 0 0 0-4.6zM8.5 14.7a2.3 2.3 0 1 0 0 4.6 2.3 2.3 0 0 0 0-4.6z",
  height: "M8 3.5h8v17H8zM8 7.5h3M8 11h4M8 14.5h3M8 18h4",
  calendar: "M5 6h14a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1zM4 10.5h16M8 3.5V8M16 3.5V8",
  pin: "M12 21s7-6.2 7-11.3A7 7 0 0 0 5 9.7C5 14.8 12 21 12 21zM12 7.2a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z",
  rupee: "M7 4.5h10M7 9h10M7 4.5h3a4.5 4.5 0 0 1 0 9H7l7 6.5",
  send: "M20.5 3.5 10 14M20.5 3.5 14 20.5 10 14 3.5 10z",
  check: "M5 12.5l4.5 4.5L19 7.5",
  star: "M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.7l5.9-.8z",
  music: "M9 17.5V5.5l10-2v12M6.5 15a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM16.5 13a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z",
  dance: "M13 3a1.9 1.9 0 1 0 0 3.8A1.9 1.9 0 0 0 13 3zM4.5 6.5 9 9.5l4-.5 6-3M12 9l-1 5.5 4 2.5-1.5 4.5M11 14.5 6.5 20",
  grid: "M6 6h.01M12 6h.01M18 6h.01M6 12h.01M12 12h.01M18 12h.01M6 18h.01M12 18h.01M18 18h.01",
  play: "M8 5l11 7-11 7z",
  film: "M4 5h16v14H4zM8 5v14M16 5v14M4 9.5h4M4 14.5h4M16 9.5h4M16 14.5h4",
  mail: "M4 6h16v12H4zM4 7l8 6 8-6",
  lock: "M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3",
  shield: "M12 3.5l7.5 2.8v5.2c0 4.6-3.2 7.7-7.5 9-4.3-1.3-7.5-4.4-7.5-9V6.3zM8.5 12l2.5 2.5 4.5-5",
  building: "M5 20.5V5l8-2v17.5M13 9h6v11.5M3 20.5h18M8 8h2M8 12h2M8 16h2M16 13h.01M16 17h.01",
  mask: "M5 5c4.5 1.6 9.5 1.6 14 0v7c0 4.5-3 8-7 8s-7-3.5-7-8zM8.5 10h2M13.5 10h2M9 14.5c1.8 1.6 4.2 1.6 6 0",
  tv: "M4 7h16v11H4zM8.5 3.5 12 7l3.5-3.5M9 21h6",
  menu: "M4 7h16M4 12h11M4 17h7",
  close: "M6 6l12 12M18 6 6 18",
  info: "M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM12 11.5V16M12 8h.01",
  logout: "M14 4.5H6v15h8M10.5 12H20M16.5 8.5 20 12l-3.5 3.5",
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 22, fill = false, stroke = 1.9, className }: { name: IconName; size?: number; fill?: boolean; stroke?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={fill ? "currentColor" : "none"} stroke="currentColor" strokeWidth={name === "grid" ? 3.4 : stroke} strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 ${className ?? ""}`} aria-hidden>
      <path d={PATHS[name]} />
    </svg>
  );
}
