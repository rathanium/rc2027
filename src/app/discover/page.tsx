import { requireAnyUser } from "@/lib/session";
import { discoverFeed } from "@/lib/discover";
import { notificationsFor } from "@/lib/store";
import { DiscoverFeed } from "./feed";

export const metadata = { title: "Discover · ReelChair" };

const MENU = {
  artist: [
    { href: "/artist", label: "Home" },
    { href: "/artist/discover", label: "Find roles" },
    { href: "/artist/auditions", label: "My auditions" },
    { href: "/artist/activity", label: "Activity" },
    { href: "/artist/profile", label: "Profile" },
  ],
  filmmaker: [
    { href: "/studio", label: "Dashboard" },
    { href: "/studio/talent", label: "Discover talent" },
    { href: "/studio/projects", label: "Projects" },
    { href: "/studio/applications", label: "Applications" },
    { href: "/studio/profile", label: "Profile" },
  ],
  admin: [{ href: "/admin", label: "Admin" }],
};

export default async function DiscoverPage() {
  const user = await requireAnyUser();
  const cards = discoverFeed(user);
  const unread = notificationsFor(user.id).filter((n) => !n.read).length;
  return (
    <DiscoverFeed
      cards={cards}
      user={{ name: user.name, role: user.role }}
      menu={MENU[user.role]}
      searchHref={user.role === "artist" ? "/artist/discover" : user.role === "filmmaker" ? "/studio/talent" : "/admin"}
      postHref={user.role === "artist" ? "/artist/profile#discover" : user.role === "filmmaker" ? "/studio/projects" : undefined}
      unread={unread}
    />
  );
}
