import { ActivityList, MarkAllRead } from "@/components/activity-list";
import { PageHead } from "@/components/ui";
import { requireUser } from "@/lib/session";
import { notificationsFor } from "@/lib/store";

export const metadata = { title: "Activity" };

export default async function ArtistActivity() {
  const user = await requireUser("artist");
  const items = notificationsFor(user.id);
  return (
    <div className="rc-rise px-4 pt-3">
      <PageHead title="Activity" back="/artist" action={items.some((n) => !n.read) && <MarkAllRead />} />
      <ActivityList items={items} empty="Nothing yet. Updates on your applications and new roles show up here." />
    </div>
  );
}
