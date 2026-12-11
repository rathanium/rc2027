import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getUser } from "./store";
import type { User } from "./types";

// Demo sign-in: a cookie holds the chosen demo user. Production uses Supabase phone OTP
// (see README); requireUser keeps the same shape so pages do not change.
export const SESSION_COOKIE = "rc_demo_user";

export async function currentUser(): Promise<User | undefined> {
  const jar = await cookies();
  const uid = jar.get(SESSION_COOKIE)?.value;
  return uid ? getUser(uid) : undefined;
}

export async function requireUser(role: User["role"]): Promise<User> {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (user.role !== role && user.role !== "admin") redirect(user.role === "artist" ? "/artist" : "/studio");
  return user;
}

/** Any signed-in user (Discover is shared by artists, filmmakers and admins). */
export async function requireAnyUser(): Promise<User> {
  const user = await currentUser();
  if (!user) redirect("/login");
  return user;
}
