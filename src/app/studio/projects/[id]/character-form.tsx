"use client";

import { useActionState } from "react";
import { createCharacter, type FormState } from "@/app/actions";
import { btnPrimary, check, input, label } from "@/components/ui";
import { BRAND } from "@/lib/brand";
import { ALLOWED_APPEARANCE_TAGS } from "@/lib/matching";

const BODY = ["slim", "lean", "athletic", "average", "heavy"];
const IMPORTANT = [
  ["age", "Age"],
  ["height", "Height"],
  ["languages", "Languages"],
  ["skills", "Skills"],
  ["location", "Location"],
  ["experience", "Experience"],
  ["bodyType", "Body type"],
  ["appearance", "Appearance"],
];

export function CharacterForm({ projectId }: { projectId: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(createCharacter, {});
  return (
    <form action={action} className="grid gap-5 sm:grid-cols-2 md:rounded-3xl md:border md:border-line md:bg-card md:p-7 md:shadow-card">
      <input type="hidden" name="projectId" value={projectId} />
      <div className="sm:col-span-2"><label className={label} htmlFor="name">Character name</label><input id="name" name="name" required placeholder="Surya, male lead" className={input} /></div>
      <div className="sm:col-span-2"><label className={label} htmlFor="description">Description</label><textarea id="description" name="description" rows={3} className={`${input} h-auto py-3`} /></div>
      <div>
        <label className={label} htmlFor="gender">Gender (only if relevant to the role)</label>
        <select id="gender" name="gender" className={input}><option value="">Not specified</option><option value="female">Female</option><option value="male">Male</option><option value="non_binary">Non-binary</option><option value="any">Any</option></select>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div><label className={label} htmlFor="ageMin">Age from</label><input id="ageMin" name="ageMin" type="number" min={1} max={99} className={input} /></div>
        <div><label className={label} htmlFor="ageMax">Age to</label><input id="ageMax" name="ageMax" type="number" min={1} max={99} className={input} /></div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div><label className={label} htmlFor="heightMinFt">Height from (ft)</label><input id="heightMinFt" name="heightMinFt" type="number" step="0.01" placeholder="6.0" className={input} /></div>
        <div><label className={label} htmlFor="heightMaxFt">Height to (ft)</label><input id="heightMaxFt" name="heightMaxFt" type="number" step="0.01" placeholder="6.25" className={input} /></div>
      </div>
      <div>
        <label className={label} htmlFor="experiencePref">Fresher or experienced</label>
        <select id="experiencePref" name="experiencePref" className={input}><option value="either">Either</option><option value="fresher">Fresher</option><option value="experienced">Experienced</option></select>
      </div>
      <fieldset className="sm:col-span-2">
        <legend className={label}>Body type (only if relevant)</legend>
        <div className="flex flex-wrap gap-x-5 gap-y-1">{BODY.map((b) => <label key={b} className="flex min-h-11 items-center gap-2 text-[15px] capitalize"><input type="checkbox" name="bodyTypes" value={b} className={check} />{b}</label>)}</div>
      </fieldset>
      <fieldset className="sm:col-span-2">
        <legend className={label}>Appearance (role-specific traits only)</legend>
        <div className="flex flex-wrap gap-x-5 gap-y-1">{ALLOWED_APPEARANCE_TAGS.map((t) => <label key={t} className="flex min-h-11 items-center gap-2 text-[15px] capitalize"><input type="checkbox" name="appearanceTags" value={t} className={check} />{t}</label>)}</div>
        <p className="mt-1 text-sm text-muted">Skin complexion cannot be a requirement on {BRAND}.</p>
      </fieldset>
      <div><label className={label} htmlFor="languages">Languages (comma separated)</label><input id="languages" name="languages" defaultValue="Kannada" className={input} /></div>
      <div><label className={label} htmlFor="skills">Skills (comma separated)</label><input id="skills" name="skills" placeholder="Bharatanatyam, Horse riding" className={input} /></div>
      <div><label className={label} htmlFor="shootCity">Shooting city</label><input id="shootCity" name="shootCity" className={input} /></div>
      <div><label className={label} htmlFor="shootDates">Shoot dates</label><input id="shootDates" name="shootDates" placeholder="Feb to Apr 2027" className={input} /></div>
      <div><label className={label} htmlFor="remuneration">Remuneration</label><input id="remuneration" name="remuneration" className={input} /></div>
      <div><label className={label} htmlFor="deadline">Apply by</label><input id="deadline" name="deadline" type="date" required className={input} /></div>
      <div className="sm:col-span-2"><label className={label} htmlFor="auditionInstructions">Audition instructions</label><textarea id="auditionInstructions" name="auditionInstructions" rows={3} required className={`${input} h-auto py-3`} /></div>
      <fieldset className="sm:col-span-2">
        <legend className={label}>Mark as important (flagged in results, never used to hide artists)</legend>
        <div className="flex flex-wrap gap-x-5 gap-y-1">{IMPORTANT.map(([k, l]) => <label key={k} className="flex min-h-11 items-center gap-2 text-[15px]"><input type="checkbox" name="important" value={k} className={check} />{l}</label>)}</div>
      </fieldset>
      <label className="flex min-h-11 items-center gap-2 text-[15px] sm:col-span-2"><input type="checkbox" name="minorRole" className={check} />This role is for a child artist (guardian-managed applications only)</label>
      {state.error && <p role="alert" className="rounded-2xl bg-danger-soft p-3.5 text-sm text-danger sm:col-span-2">{state.error}</p>}
      <div className="sm:col-span-2"><button disabled={pending} className={btnPrimary}>{pending ? "Publishing…" : "Publish role"}</button></div>
    </form>
  );
}
