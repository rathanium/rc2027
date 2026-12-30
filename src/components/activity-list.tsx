import Link from "next/link";
import { markAllRead } from "@/app/actions";
import { Empty } from "@/components/ui";
import { timeAgo } from "@/lib/format";
import type { Notification } from "@/lib/types";
import { Icon, type IconName } from "./icons";

const KIND: Record<Notification["kind"], { label: string; icon: IconName }> = {
  recommendation: { label: "Recommended", icon: "star" },
  status: { label: "Application", icon: "send" },
  invitation: { label: "Invitation", icon: "mail" },
  announcement: { label: "Following", icon: "film" },
  deadline: { label: "Deadline", icon: "calendar" },
  application: { label: "Application", icon: "inbox" },
};

export function MarkAllRead() {
  return <form action={markAllRead}><button className="h-11 whitespace-nowrap text-sm font-semibold text-brand hover:underline">Mark all read</button></form>;
}

export function ActivityList({ items, empty }: { items: Notification[]; empty: string }) {
  if (!items.length) return <Empty>{empty}</Empty>;
  return (
    <ul className="space-y-2.5">
      {items.map((n) => {
        const k = KIND[n.kind];
        const body = (
          <>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-lilac text-violet"><Icon name={k.icon} size={19} fill={k.icon === "star"} /></span>
            <span className="min-w-0 flex-1">
              <span className={`block text-[15px] leading-snug ${n.read ? "" : "font-semibold"}`}>{n.text}</span>
              <span className="mt-0.5 block text-sm text-muted">{k.label} · {timeAgo(n.createdAt)}</span>
            </span>
            {!n.read && <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-brand" role="img" aria-label="New" />}
          </>
        );
        const cls = `flex items-start gap-3 rounded-2xl border border-line p-3.5 ${n.read ? "bg-card" : "bg-tint"}`;
        return <li key={n.id}>{n.href ? <Link href={n.href} className={`${cls} hover:border-[#c3c8ec]`}>{body}</Link> : <div className={cls}>{body}</div>}</li>;
      })}
    </ul>
  );
}
