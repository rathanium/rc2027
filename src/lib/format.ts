import type { ApplicationStatus, ProjectType } from "./types";

export const PROJECT_TYPE_LABEL: Record<ProjectType, string> = {
  feature_film: "Feature film",
  tv_serial: "TV serial",
  web_series: "Web series",
  short_film: "Short film",
  advertisement: "Advertisement",
  music_video: "Music video",
  theatre: "Theatre",
};

export const STATUS_LABEL: Record<ApplicationStatus, string> = {
  applied: "Applied",
  viewed: "Viewed",
  shortlisted: "Shortlisted",
  invited: "Invited",
  audition: "Audition round",
  selected: "Selected",
  not_selected: "Not selected",
  withdrawn: "Withdrawn",
};

export const PIPELINE: ApplicationStatus[] = ["applied", "viewed", "shortlisted", "invited", "audition", "selected"];

export function formatDate(iso: string) {
  return new Date(iso.length === 10 ? iso + "T00:00:00Z" : iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
}

export function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });
}

export const duration = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;

export function daysLeft(deadline: string, now = new Date()) {
  const ms = new Date(deadline + "T23:59:59+05:30").getTime() - now.getTime();
  const days = Math.ceil(ms / 86_400_000);
  if (days < 0) return "Closed";
  if (days === 0) return "Closes today";
  return days === 1 ? "1 day left" : `${days} days left`;
}

export function timeAgo(iso: string, now = new Date()) {
  const mins = Math.round((now.getTime() - new Date(iso).getTime()) / 60000);
  if (mins < 60) return `${Math.max(1, mins)} min ago`;
  const h = Math.round(mins / 60);
  if (h < 24) return `${h} h ago`;
  return formatDate(iso);
}
