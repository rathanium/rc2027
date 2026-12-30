import { setOnDiscover } from "@/app/actions";
import type { DiscoverKind } from "@/lib/types";

/** A small switch that puts one thing on Explore or takes it off. */
export function DiscoverToggle({ kind, refId, on, back, label, disabled, note }: { kind: DiscoverKind; refId: string; on: boolean; back: string; label: string; disabled?: string; note?: string }) {
  return (
    <form action={setOnDiscover} className="flex items-center justify-between gap-3 py-3.5">
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="refId" value={refId} />
      <input type="hidden" name="on" value={on ? "0" : "1"} />
      <input type="hidden" name="back" value={back} />
      <span className="min-w-0 text-[15px]">
        <span className="block font-medium">{label}</span>
        {(disabled || note) && <span className="block text-sm text-muted">{disabled ?? note}</span>}
      </span>
      <button
        role="switch"
        aria-checked={on}
        aria-label={`${label}: show on Explore`}
        disabled={!!disabled && !on}
        className={`relative h-7 w-12 shrink-0 rounded-full transition-colors disabled:opacity-40 ${on ? "bg-brand" : "bg-[#b4b8da]"}`}
      >
        <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${on ? "left-6" : "left-1"}`} />
      </button>
    </form>
  );
}
