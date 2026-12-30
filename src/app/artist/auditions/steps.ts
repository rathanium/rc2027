import type { ApplicationStatus } from "@/lib/types";

// How far an application has come. A step is done once the status has reached it.
const STEPS: { name: string; waiting: string; reached: ApplicationStatus[] }[] = [
  { name: "Applied", waiting: "", reached: ["applied", "viewed", "shortlisted", "invited", "audition", "selected", "not_selected", "withdrawn"] },
  { name: "Viewed by the casting team", waiting: "The house looks at your profile and portfolio", reached: ["viewed", "shortlisted", "invited", "audition", "selected", "not_selected"] },
  { name: "Shortlisted", waiting: "You get a notification if you are shortlisted", reached: ["shortlisted", "invited", "audition", "selected"] },
  { name: "Audition", waiting: "The house sends an invitation", reached: ["invited", "audition", "selected"] },
  { name: "Result", waiting: "The final decision from the house", reached: ["selected", "not_selected"] },
];

export const stepsReached = (status: ApplicationStatus) => STEPS.map((s) => ({ name: s.name, waiting: s.waiting, done: s.reached.includes(status) }));
