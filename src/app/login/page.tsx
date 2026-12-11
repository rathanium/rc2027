import { signIn } from "@/app/actions";
import { listOrgs } from "@/lib/store";

const DEMO = [
  { userId: "u_kavya", title: "I'm an artist", who: "Kavya Shetty · actress, dancer, singer" },
  { userId: "u_raghav", title: "I'm a filmmaker", who: "Raghav Iyengar · Kaveri Talkies (verified)" },
  { userId: "u_admin", title: "Admin", who: "Verify houses, review reports" },
];

export default function Login() {
  const houses = listOrgs().filter((o) => o.verified).length;
  return (
    <main className="flex min-h-dvh flex-col bg-black text-white">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 py-12">
        <p className="font-display text-sm font-semibold uppercase tracking-[0.3em] text-gold">ReelChair</p>
        <h1 className="mt-3 font-display text-4xl font-bold uppercase leading-tight">Get cast in Kannada cinema</h1>
        <p className="mt-3 text-sm text-white/70">Auditions from {houses} verified production houses. Free for artists. Genuine auditions never ask for money.</p>

        <form action={signIn} className="mt-10 space-y-3">
          {DEMO.map((d) => (
            <button key={d.userId} name="userId" value={d.userId} className="block w-full rounded border border-white/15 bg-white/5 px-4 py-4 text-left hover:border-gold">
              <span className="block font-display text-xl font-bold uppercase tracking-wide">{d.title}</span>
              <span className="block text-sm text-white/60">{d.who}</span>
            </button>
          ))}
        </form>
        <p className="mt-6 text-xs text-white/50">Demo mode: pick a sample account. With Supabase connected, artists and filmmakers sign in with their phone number and a one-time code.</p>
      </div>
    </main>
  );
}
