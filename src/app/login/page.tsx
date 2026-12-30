import { signIn } from "@/app/actions";
import { SunsetScene } from "@/components/art";
import { Icon, type IconName } from "@/components/icons";
import { Logo } from "@/components/ui";
import { listOrgs } from "@/lib/store";

export const metadata = { title: "Sign in" };

const DEMO: { userId: string; title: string; who: string; icon: IconName }[] = [
  { userId: "u_kavya", title: "I’m an artist", who: "Kavya Shetty, actor, dancer and singer", icon: "star" },
  { userId: "u_raghav", title: "I’m a filmmaker", who: "Raghav Iyengar, Kaveri Talkies", icon: "slate" },
  { userId: "u_admin", title: "Admin", who: "Production houses and reports", icon: "shield" },
];

export default function Login() {
  const houses = listOrgs().filter((o) => o.verified).length;
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col bg-card shadow-card">
      <div className="relative flex min-h-[42dvh] flex-col justify-between overflow-hidden px-6 pb-14 pt-6">
        <SunsetScene />
        <div className="relative"><Logo size="lg" /></div>
        <h1 className="relative mt-20 text-4xl font-bold leading-[1.08] text-white">Get cast in<br /><span className="text-[#c8c2ff]">Kannada cinema</span></h1>
      </div>
      <div className="rc-rise relative -mt-7 flex-1 rounded-t-3xl bg-card px-6 pb-10 pt-7">
        <p className="leading-relaxed text-[#33365f]">Auditions from {houses} verified production houses. Free for artists. Genuine auditions never ask for money.</p>
        <form action={signIn} className="mt-6 space-y-3">
          {DEMO.map((d) => (
            <button key={d.userId} name="userId" value={d.userId} className="flex w-full items-center gap-4 rounded-2xl border border-line bg-tint p-4 text-left transition hover:border-brand active:scale-[0.99]">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-card text-brand"><Icon name={d.icon} size={25} fill={d.icon === "star"} /></span>
              <span className="flex-1"><span className="block text-lg font-bold leading-tight">{d.title}</span><span className="block text-sm text-muted">{d.who}</span></span>
              <Icon name="chevron" size={19} />
            </button>
          ))}
        </form>
        <p className="mt-6 text-sm text-muted">Demo mode: pick a sample account. Later, artists and filmmakers sign in with their phone number and a one-time code.</p>
      </div>
    </main>
  );
}
