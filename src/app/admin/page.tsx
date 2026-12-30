import { signOut } from "@/app/actions";
import { Logo, Verified, btnSmall, card } from "@/components/ui";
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
        <Logo />
        <form action={signOut}><button className={`${btnSmall} bg-card hover:bg-tint`}>Sign out</button></form>
      </div>
      <h1 className="text-3xl font-bold">Admin</h1>
      <section>
        <h2 className="mb-3 text-lg font-bold">Production houses</h2>
        <ul className={`${card} divide-y divide-line`}>
          {orgs.map((o) => (
            <li key={o.id} className="flex items-center justify-between gap-3 px-4 py-3">
              <span>{o.name} · {o.city}</span>
              {o.verified ? <span className="flex items-center gap-1.5"><Verified size={17} />Verified</span> : <span className="whitespace-nowrap rounded-full bg-peach px-3 text-sm leading-7">Awaiting verification</span>}
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className="mb-3 text-lg font-bold">Reports ({reports.length})</h2>
        {reports.length ? (
          <ul className={`${card} divide-y divide-line`}>
            {reports.map((r) => <li key={r.id} className="px-4 py-3">{r.reason.replace("_", " ")} on {r.targetType} {r.targetId} · {formatDate(r.createdAt)}{r.details ? ` · “${r.details}”` : ""}</li>)}
          </ul>
        ) : <p className="text-sm text-muted">No reports.</p>}
      </section>
      <p className="text-sm text-muted">Approving houses and casting calls, suspensions and disputes come next, on top of the Supabase tables.</p>
    </main>
  );
}
