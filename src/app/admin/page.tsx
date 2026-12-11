import { signOut } from "@/app/actions";
import { formatDate } from "@/lib/format";
import { requireUser } from "@/lib/session";
import { listOrgs, listReports } from "@/lib/store";

export default async function Admin() {
  await requireUser("admin");
  const orgs = listOrgs();
  const reports = listReports();
  return (
    <main className="mx-auto max-w-5xl space-y-8 px-4 py-8">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-4xl font-bold uppercase">Admin</h1>
        <form action={signOut}><button className="text-sm underline">Sign out</button></form>
      </div>
      <section>
        <h2 className="mb-2 font-display text-2xl font-bold uppercase">Production houses</h2>
        <ul className="divide-y divide-line rounded border border-line bg-card text-sm">
          {orgs.map((o) => (
            <li key={o.id} className="flex justify-between px-4 py-3">
              <span>{o.name} · {o.city}</span>
              <span className={o.verified ? "text-bronze" : "text-coral"}>{o.verified ? "Verified" : "Awaiting verification"}</span>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className="mb-2 font-display text-2xl font-bold uppercase">Reports ({reports.length})</h2>
        {reports.length ? (
          <ul className="divide-y divide-line rounded border border-line bg-card text-sm">
            {reports.map((r) => <li key={r.id} className="px-4 py-3">{r.reason.replace("_", " ")} on {r.targetType} {r.targetId} · {formatDate(r.createdAt)}{r.details ? ` · “${r.details}”` : ""}</li>)}
          </ul>
        ) : <p className="text-sm text-muted">No reports.</p>}
      </section>
      <p className="text-xs text-muted">Approving houses and casting calls, suspensions and disputes come next, on top of the Supabase tables.</p>
    </main>
  );
}
