// Core domain types shared by the data layer, matching engine and UI.

export type Role = "artist" | "filmmaker" | "admin";
export type Gender = "female" | "male" | "non_binary" | "any";
export type Proficiency = "native" | "fluent" | "conversational" | "basic";
export type ExperienceLevel = "fresher" | "experienced";
export type ExperiencePref = "fresher" | "experienced" | "either";
export type BodyType = "slim" | "lean" | "athletic" | "average" | "heavy";
export type ProjectType =
  | "feature_film"
  | "tv_serial"
  | "web_series"
  | "short_film"
  | "advertisement"
  | "music_video"
  | "theatre";
export type ProjectStatus = "announced" | "casting" | "pre_production" | "shooting" | "post_production" | "released";
export type ApplicationStatus =
  | "applied"
  | "viewed"
  | "shortlisted"
  | "invited"
  | "audition"
  | "selected"
  | "not_selected"
  | "withdrawn";
export type MediaKind = "photo" | "intro_video" | "audition" | "performance" | "dance" | "singing" | "comedy";
export type Visibility = "public" | "verified_only" | "hidden";

export interface LanguageSkill {
  language: string;
  proficiency: Proficiency;
}

export interface Media {
  id: string;
  ownerId: string;
  kind: MediaKind;
  title: string;
  url?: string;
  durationSec?: number;
  private: boolean;
}

export interface ArtistProfile {
  id: string;
  userId: string;
  displayName: string;
  displayNameKn?: string;
  dateOfBirth: string; // ISO date
  gender: Gender;
  city: string;
  state: string;
  willingToTravel: boolean;
  heightCm: number;
  bodyType: BodyType;
  appearanceTags: string[]; // from ALLOWED_APPEARANCE_TAGS only
  languages: LanguageSkill[];
  skills: string[];
  experienceLevel: ExperienceLevel;
  credits: string[];
  categories: ProjectType[];
  availableFrom?: string;
  remunerationNote?: string;
  visibility: Visibility;
  contactNeedsApproval: boolean;
  isMinor: boolean;
  guardianUserId?: string;
  bio?: string;
  media: Media[];
}

export interface Organisation {
  id: string;
  name: string;
  nameKn?: string;
  type: "production_house" | "studio" | "agency" | "independent";
  city: string;
  about: string;
  foundedYear?: number;
  verified: boolean;
  pastProjects: string[];
}

export interface Project {
  id: string;
  orgId: string;
  title: string;
  titleKn?: string;
  type: ProjectType;
  director: string;
  genre: string;
  language: string;
  description: string;
  shootStart?: string;
  shootEnd?: string;
  locations: string[];
  status: ProjectStatus;
  approved: boolean; // admin moderation
  posterTone: string; // placeholder colour until posters are uploaded
}

export interface RequirementWeights {
  age: number;
  languages: number;
  location: number;
  height: number;
  skills: number;
  experience: number;
  bodyType: number;
  appearance: number;
}

export type RequirementKey = keyof RequirementWeights;

export interface Character {
  id: string;
  projectId: string;
  name: string;
  description: string;
  gender?: Gender;
  ageMin?: number;
  ageMax?: number;
  heightMinCm?: number;
  heightMaxCm?: number;
  bodyTypes: BodyType[];
  appearanceTags: string[];
  languages: string[];
  skills: string[];
  experiencePref: ExperiencePref;
  shootCity?: string;
  shootState?: string;
  shootDates?: string;
  remuneration?: string;
  auditionInstructions: string;
  deadline: string; // ISO date
  weights?: Partial<RequirementWeights>;
  important: RequirementKey[];
  minorRole: boolean;
}

export interface Application {
  id: string;
  characterId: string;
  artistId: string;
  mediaIds: string[];
  note?: string;
  status: ApplicationStatus;
  round: number;
  matchSnapshot: number;
  guardianApprovedAt?: string; // required before a minor's application reaches the house
  createdAt: string;
  updatedAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  kind: "recommendation" | "status" | "invitation" | "announcement" | "deadline" | "application";
  text: string;
  href?: string;
  createdAt: string;
  read: boolean;
}

export interface User {
  id: string;
  name: string;
  role: Role;
  phone?: string;
  orgId?: string; // filmmakers
  artistId?: string; // artists
}

/** A casting call as artists browse it: one character plus its project and house. */
export interface CastingCall {
  character: Character;
  project: Project;
  org: Organisation;
}

// ---------- Discover ----------
// Things a user chooses to put on the full-screen Discover feed.
// photo: an artist's portfolio photo · profile: an artist profile spotlight (a paid
// placement; free while ReelChair is in launch) · audition: a casting call ·
// poster: a project's poster release.
export type DiscoverKind = "photo" | "profile" | "audition" | "poster";

export interface DiscoverPost {
  id: string;
  kind: DiscoverKind;
  refId: string; // media id, artist id, character id or project id
  postedBy: string; // user id
  createdAt: string;
  likes: string[]; // user ids
  paid?: boolean; // profile spotlight
}
