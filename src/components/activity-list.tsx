import Link from "next/link";
import { markAllRead } from "@/app/actions";
import { Empty } from "@/components/ui";
import { timeAgo } from "@/lib/format";
import { currentUser } from "@/lib/session";
import { notificationsFor } from "@/lib/store";

const KIND_LABEL = { recommendation: "Recommended", status: "Application", invitation: "Invitation", announcement: "Following", deadline: "Deadline", application: "Application" } as const;

export async function ActivityList() {
  const user = (await currentUser())!;
  const items = notificationsFor(user.id);
  const unread = items.filter((n) => !n.read).length;
  return (
    <div>
      <div className="flex items-center justify-between px-4 py-3">
        <h1 className="font-display text-2xl font-bold uppercase">Activity</h1>
        {unread > 0 && (
          <form action={markAllRead}>
            <button className="text-sm text-bronze">Mark all read</button>
          </form>
        )}
      </div>
      {items.length ? (
        <ul>
          {items.map((n) => {
            const body = (
              <>
                <p className="text-sm leading-snug">{n.text}</p>
                <p className="mt-1 text-xs text-coral">{KIND_LABEL[n.kind]} · {timeAgo(n.createdAt)}</p>
              </>
            );
            return (
              <li key={n.id} className={`border-b border-line px-4 py-3 ${n.read ? "bg-card" : "bg-[#fff6f4]"}`}>
                {n.href ? <Link href={n.href} className="block">{body}</Link> : body}
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="px-4"><Empty>Nothing yet. Updates on your applications and new roles show up here.</Empty></div>
      )}
    </div>
  );
}
