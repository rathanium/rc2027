import { ActivityList, MarkAllRead } from "@/components/activity-list";
import { PageHead } from "@/components/ui";
import { requireUser } from "@/lib/session";
import { notificationsFor } from "@/lib/store";

export const metadata = { title: "Activity" };

export default async function StudioActivity() {
  const user = await requireUser("filmmaker");
  const items = notificationsFor(user.id);
  return (
    <div className="rc-rise max-w-3xl px-4 pt-3 md:px-0 md:pt-8">
      <PageHead title="Activity" back="/studio" action={items.some((n) => !n.read) && <MarkAllRead />} />
      <ActivityList items={items} empty="Nothing yet. New applications and casting updates show up here." />
    </div>
  );
}
