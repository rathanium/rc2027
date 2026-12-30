"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, currentUser, requireUser } from "@/lib/session";
import * as store from "@/lib/store";
import type { ApplicationStatus, BodyType, ExperiencePref, Gender, ProjectType, RequirementKey, Visibility } from "@/lib/types";

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const num = (f: FormData, k: string) => {
  const v = str(f, k);
  return v === "" ? undefined : Number(v);
};
const list = (f: FormData, k: string) =>
  str(f, k)
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
/** Adds a query parameter to a path, keeping any #section at the end. */
const withParam = (path: string, param: string) => {
  const [base, hash] = path.split("#");
  return base + (base.includes("?") ? "&" : "?") + param + (hash ? `#${hash}` : "");
};
const feetToCm = (v: number | undefined) => (v == null ? undefined : Math.round(v * 30.48 * 10) / 10);

export async function signIn(formData: FormData) {
  const uid = str(formData, "userId");
  const user = store.getUser(uid);
  if (!user) return;
  (await cookies()).set(SESSION_COOKIE, uid, { httpOnly: true, sameSite: "lax", path: "/" });
  redirect(user.role === "admin" ? "/admin" : "/discover");
}

export async function signOut() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/login");
}

export async function applyToRole(formData: FormData) {
  const user = await requireUser("artist");
  const characterId = str(formData, "characterId");
  const mediaIds = formData.getAll("mediaIds").map(String);
  const app = store.apply(characterId, user.artistId!, mediaIds, str(formData, "note") || undefined);
  revalidatePath("/artist", "layout");
  redirect(`/artist/auditions/${app.id}?sent=1`);
}

export async function toggleSave(formData: FormData) {
  const user = await currentUser();
  if (!user) redirect("/login");
  store.toggleSave(user.id, str(formData, "characterId"));
  revalidatePath("/artist", "layout");
}

export async function toggleShortlistArtist(formData: FormData) {
  const user = await requireUser("filmmaker");
  const artistId = str(formData, "artistId");
  if (store.listTalent(store.getOrg(user.orgId!)).some((a) => a.id === artistId)) store.toggleShortlistArtist(user.id, artistId);
  revalidatePath("/studio", "layout");
}

export async function toggleFollow(formData: FormData) {
  const user = await currentUser();
  if (!user) redirect("/login");
  store.toggleFollow(user.id, str(formData, "targetId"));
  revalidatePath("/artist", "layout");
}

export async function setStatus(formData: FormData) {
  await requireUser("filmmaker");
  store.setApplicationStatus(str(formData, "applicationId"), str(formData, "status") as ApplicationStatus);
  revalidatePath("/studio", "layout");
}

export async function inviteArtist(formData: FormData) {
  await requireUser("filmmaker");
  store.invite(str(formData, "characterId"), str(formData, "artistId"));
  revalidatePath("/studio", "layout");
}

export async function createProject(formData: FormData) {
  const user = await requireUser("filmmaker");
  const p = store.createProject({
    orgId: user.orgId!,
    title: str(formData, "title"),
    titleKn: str(formData, "titleKn") || undefined,
    type: str(formData, "type") as ProjectType,
    director: str(formData, "director"),
    genre: str(formData, "genre"),
    language: str(formData, "language") || "Kannada",
    description: str(formData, "description"),
    shootStart: str(formData, "shootStart") || undefined,
    shootEnd: str(formData, "shootEnd") || undefined,
    locations: list(formData, "locations"),
    status: "casting",
    posterTone: "#16262B",
  });
  revalidatePath("/studio", "layout");
  redirect(`/studio/projects/${p.id}`);
}

export type FormState = { error?: string };

export async function createCharacter(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireUser("filmmaker");
  const projectId = str(formData, "projectId");
  try {
    store.createCharacter({
      projectId,
      name: str(formData, "name"),
      description: str(formData, "description"),
      gender: (str(formData, "gender") || undefined) as Gender | undefined,
      ageMin: num(formData, "ageMin"),
      ageMax: num(formData, "ageMax"),
      heightMinCm: feetToCm(num(formData, "heightMinFt")),
      heightMaxCm: feetToCm(num(formData, "heightMaxFt")),
      bodyTypes: formData.getAll("bodyTypes").map(String) as BodyType[],
      appearanceTags: formData.getAll("appearanceTags").map(String),
      languages: list(formData, "languages"),
      skills: list(formData, "skills"),
      experiencePref: (str(formData, "experiencePref") || "either") as ExperiencePref,
      shootCity: str(formData, "shootCity") || undefined,
      shootState: "Karnataka",
      shootDates: str(formData, "shootDates") || undefined,
      remuneration: str(formData, "remuneration") || undefined,
      auditionInstructions: str(formData, "auditionInstructions"),
      deadline: str(formData, "deadline"),
      important: formData.getAll("important").map(String) as RequirementKey[],
      minorRole: formData.get("minorRole") === "on",
    });
  } catch (e) {
    return { error: (e as Error).message };
  }
  revalidatePath("/studio", "layout");
  redirect(`/studio/projects/${projectId}`);
}

export async function updatePrivacy(formData: FormData) {
  const user = await requireUser("artist");
  store.updateArtistPrivacy(user.artistId!, {
    visibility: str(formData, "visibility") as Visibility,
    contactNeedsApproval: formData.get("contactNeedsApproval") === "on",
  });
  revalidatePath("/artist/profile");
}

export async function reportItem(formData: FormData) {
  const user = await currentUser();
  if (!user) redirect("/login");
  store.report(user.id, str(formData, "targetType"), str(formData, "targetId"), str(formData, "reason"), str(formData, "details") || undefined);
  const back = str(formData, "back") || "/";
  redirect(withParam(back, "reported=1"));
}

export async function markAllRead() {
  const user = await currentUser();
  if (!user) redirect("/login");
  store.markAllRead(user.id);
  revalidatePath("/", "layout");
}

// ---------- Discover ----------
export async function likeDiscoverPost(postId: string): Promise<boolean> {
  const user = await currentUser();
  if (!user) redirect("/login");
  return store.toggleDiscoverLike(user.id, postId);
}

export async function setOnDiscover(formData: FormData) {
  const user = await currentUser();
  if (!user) redirect("/login");
  const kind = str(formData, "kind") as "photo" | "profile" | "audition" | "poster";
  const back = str(formData, "back") || "/discover";
  try {
    store.setOnDiscover(user, kind, str(formData, "refId"), str(formData, "on") === "1");
  } catch (e) {
    redirect(withParam(back, "discoverError=" + encodeURIComponent((e as Error).message)));
  }
  revalidatePath("/discover");
  revalidatePath(back.split(/[?#]/)[0]);
}
