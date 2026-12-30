"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Icon } from "@/components/icons";
import { btnPrimary, input } from "@/components/ui";
import { AGE_RANGES, EYE_TAGS, FILTER_KEYS, HAIR_TAGS, HEIGHT_RANGES, KIND_LABEL, matchesFilters, type TalentFilters, type TalentRow } from "@/lib/talent-search";

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const opts = (xs: readonly string[]) => xs.map((x) => [x, cap(x)] as [string, string]);

/** A dropdown that looks like a pill and turns blue once something is chosen. */
function Pill({ label, value, options, onChange, wide = false }: { label: string; value?: string; options: [string, string][]; onChange: (v: string) => void; wide?: boolean }) {
  return (
    <span className={`relative inline-flex ${wide ? "w-full" : ""}`}>
      <select aria-label={label} value={value ?? ""} onChange={(e) => onChange(e.target.value)} className={`h-11 appearance-none rounded-full border pl-4 pr-9 text-[15px] font-medium ${wide ? "w-full" : "max-w-44"} ${value ? "border-brand bg-sky text-brand-dark" : "border-line bg-tint text-ink"}`}>
        <option value="">{label}</option>
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
      <Icon name="down" size={16} stroke={2.4} className="pointer-events-none absolute right-3.5 top-3.5" />
    </span>
  );
}

export function TalentFilterForm({ rows, initial, roles, character, min, searched }: { rows: TalentRow[]; initial: TalentFilters; roles: { id: string; label: string; artistIds: string[] }[]; character?: string; min?: string; searched: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [f, setF] = useState<TalentFilters>(initial);
  const [role, setRole] = useState(character ?? "");
  const [open, setOpen] = useState(!searched);
  const set = (k: keyof TalentFilters) => (v: string) => setF((p) => ({ ...p, [k]: v || undefined }));

  const eligible = roles.find((r) => r.id === role)?.artistIds;
  const count = rows.filter((r) => (eligible ? eligible.includes(r.id) : !r.child) && matchesFilters(r, f)).length;
  const adults = rows.filter((r) => !r.child);
  const cities = [...new Set(adults.map((r) => r.city))].sort();
  const skills = [...new Set(adults.flatMap((r) => r.skills))].sort();
  const active = FILTER_KEYS.filter((k) => k !== "q" && f[k]).length;

  const search = (e: React.FormEvent) => {
    e.preventDefault();
    const p = new URLSearchParams();
    if (role) p.set("character", role);
    if (role && role === character && min) p.set("min", min);
    for (const k of FILTER_KEYS) if (f[k]?.trim()) p.set(k, f[k]!.trim());
    if (![...p.keys()].length) p.set("sort", "all");
    start(() => router.push(`/studio/talent?${p}`));
    setOpen(false);
  };

  return (
    <form onSubmit={search} className="space-y-5">
      <div className="flex gap-2">
        <span className="relative flex-1">
          <label htmlFor="q" className="sr-only">Search by name, skill or keyword</label>
          <Icon name="search" size={20} className="absolute left-4 top-3.5 text-muted" />
          <input id="q" type="search" enterKeyHint="search" value={f.q ?? ""} onChange={(e) => set("q")(e.target.value)} placeholder="Search by name or skill" className={`${input} pl-12`} />
        </span>
        <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label="Filters" className={`relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl lg:hidden ${open ? "bg-brand text-white" : "bg-tint text-ink"}`}>
          <Icon name="sliders" />
          {active > 0 && !open && <span className="absolute -right-1 -top-1 rounded-full bg-brand px-1.5 text-xs font-bold leading-5 text-white">{active}</span>}
        </button>
      </div>

      <div className={`space-y-5 ${open ? "" : "hidden lg:block"}`}>
        <div>
          <p className="mb-2 font-semibold">Casting for</p>
          <Pill wide label="Any role" value={role} options={roles.map((r) => [r.id, r.label])} onChange={setRole} />
          <p className="mt-1.5 text-sm text-muted">Pick a role to see how well each artist fits it.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Pill label="Age" value={f.age} options={AGE_RANGES.map((r) => [r, r === "46-99" ? "46 and over" : r.replace("-", " to ")])} onChange={set("age")} />
          <Pill label="Gender" value={f.gender} options={[["female", "Female"], ["male", "Male"], ["non_binary", "Non-binary"]]} onChange={set("gender")} />
          <Pill label="Height" value={f.height} options={Object.entries(HEIGHT_RANGES).map(([k, h]) => [k, h.label])} onChange={set("height")} />
          <Pill label="Location" value={f.city} options={opts(cities)} onChange={set("city")} />
        </div>
        <div>
          <p className="mb-2 font-semibold">Skills</p>
          <div className="flex flex-wrap gap-2">
            <Pill label="Any talent" value={f.kind} options={Object.entries(KIND_LABEL)} onChange={set("kind")} />
            <Pill label="Any skill" value={f.skill} options={opts(skills)} onChange={set("skill")} />
          </div>
        </div>
        <div>
          <p className="mb-2 font-semibold">Appearance <span className="font-normal text-muted">(optional)</span></p>
          <div className="flex flex-wrap gap-2">
            <Pill label="Hair" value={f.hair} options={opts(HAIR_TAGS)} onChange={set("hair")} />
            <Pill label="Eyes" value={f.eyes} options={opts(EYE_TAGS)} onChange={set("eyes")} />
            <Pill label="Body type" value={f.body} options={opts(["slim", "lean", "athletic", "average", "heavy"])} onChange={set("body")} />
          </div>
        </div>
        <div className="divide-y divide-line border-y border-line">
          <div className="flex items-center justify-between py-2.5"><span className="font-semibold">Experience level</span><Pill label="Any" value={f.experience} options={[["fresher", "Fresher"], ["experienced", "Experienced"]]} onChange={set("experience")} /></div>
          <div className="flex items-center justify-between py-2.5"><span className="font-semibold">Availability</span><Pill label="Any time" value={f.available} options={[["now", "Available now"], ["30", "Within 30 days"]]} onChange={set("available")} /></div>
          <label className="flex min-h-14 items-center justify-between font-semibold">Only artists I saved<input type="checkbox" checked={!!f.saved} onChange={(e) => set("saved")(e.target.checked ? "1" : "")} className="h-5 w-5 accent-brand" /></label>
        </div>
        <button disabled={pending} className={`${btnPrimary} w-full`}><Icon name="search" size={20} />{pending ? "Searching…" : `Search artists (${count})`}</button>
        {(active > 0 || f.q || role) && <Link href="/studio/talent" onClick={() => { setF({}); setRole(""); }} className="flex h-10 items-center justify-center text-sm font-semibold text-brand hover:underline">Clear all</Link>}
      </div>
    </form>
  );
}
