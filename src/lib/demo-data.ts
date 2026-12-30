// Sample data for demo mode (no Supabase keys). All people, houses and projects are fictional.
import { BRAND } from "./brand";
import type { Application, ArtistProfile, Character, DiscoverPost, Notification, Organisation, Project, User } from "./types";

export const demoOrgs: Organisation[] = [
  { id: "org_kaveri", name: "Kaveri Talkies", nameKn: "ಕಾವೇರಿ ಟಾಕೀಸ್", type: "production_house", city: "Bengaluru", about: "Kannada feature films and web series rooted in Karnataka's landscapes. We cast many first-time actors.", foundedYear: 2011, verified: true, pastProjects: ["Kaagada Doni (2024)", "Manjina Mane (2022)", "Hosa Belaku (2021)"] },
  { id: "org_malnad", name: "Malnad Pictures", type: "production_house", city: "Shivamogga", about: "Web series and OTT originals from the Malnad and the coast.", foundedYear: 2016, verified: true, pastProjects: ["Male Haadu (2023)"] },
  { id: "org_namma", name: "Namma Studios", type: "studio", city: "Bengaluru", about: "Prime-time Kannada television.", foundedYear: 2008, verified: true, pastProjects: ["Ondu Mane (2019 to 2023)"] },
  { id: "org_hampi", name: "Hampi Frames", type: "production_house", city: "Hosapete", about: "Advertisements and festival short films.", foundedYear: 2019, verified: true, pastProjects: ["Silk Weaves campaign (2025)"] },
  { id: "org_ranga", name: "Ranga Mantapa", type: "independent", city: "Mysuru", about: "A Mysuru theatre collective.", verified: false, pastProjects: [] },
];

export const demoProjects: Project[] = [
  { id: "prj_neeli", orgId: "org_kaveri", title: "Neeli Betta", titleKn: "ನೀಲಿ ಬೆಟ್ಟ", type: "feature_film", director: "Raghav Iyengar", genre: "Drama", language: "Kannada", description: "A family saga set on a coffee estate in the Western Ghats.", shootStart: "2027-02-01", shootEnd: "2027-04-30", locations: ["Sakleshpur", "Mysuru"], status: "casting", approved: true, posterTone: "#16262B" },
  { id: "prj_mallige", orgId: "org_kaveri", title: "Mallige", titleKn: "ಮಲ್ಲಿಗೆ", type: "web_series", director: "Sowmya Murthy", genre: "Romance", language: "Kannada", description: "Eight episodes about a flower market in Mysuru.", locations: ["Mysuru"], status: "pre_production", approved: true, posterTone: "#33263A" },
  { id: "prj_kadala", orgId: "org_malnad", title: "Kadala Theera", titleKn: "ಕಡಲ ತೀರ", type: "web_series", director: "Vinay Rao", genre: "Thriller", language: "Kannada", description: "A journalist chases a story along the Karnataka coast.", shootStart: "2027-01-10", shootEnd: "2027-03-20", locations: ["Udupi", "Malpe"], status: "casting", approved: true, posterTone: "#2E2219" },
  { id: "prj_ondoorina", orgId: "org_namma", title: "Ondoorina Kathe", titleKn: "ಒಂದೂರಿನ ಕಥೆ", type: "tv_serial", director: "Mahesh Kumar", genre: "Family drama", language: "Kannada", description: "A prime-time family drama set in a Mandya village.", locations: ["Bengaluru"], status: "casting", approved: true, posterTone: "#2E1C26" },
  { id: "prj_bisilu", orgId: "org_hampi", title: "Bisilu Kudure", titleKn: "ಬಿಸಿಲು ಕುದುರೆ", type: "short_film", director: "Ananya Kulkarni", genre: "Art house", language: "Kannada", description: "A dance-led festival short among the ruins of Hampi.", shootStart: "2027-02-05", shootEnd: "2027-02-11", locations: ["Hosapete"], status: "casting", approved: true, posterTone: "#33281A" },
];

// Sample dates were written on 11 Dec 2026. They move forward with the calendar, so the
// demo always has open roles and recent activity.
const WRITTEN_ON = Date.UTC(2026, 11, 11);
const shiftDays = Math.max(0, Math.floor((Date.now() - WRITTEN_ON) / 86_400_000));
const d = (iso: string) => new Date(Date.parse(iso + "T00:00:00Z") + shiftDays * 86_400_000).toISOString().slice(0, 10);

export const demoCharacters: Character[] = [
  { id: "ch_surya", projectId: "prj_neeli", name: "Surya, male lead", description: "A former state-level athlete who returns home to run the estate. Quiet, physical, stubborn.", gender: "male", ageMin: 25, ageMax: 32, heightMinCm: 183, heightMaxCm: 191, bodyTypes: ["athletic"], appearanceTags: ["cat-shaped eyes"], languages: ["Kannada"], skills: [], experiencePref: "either", shootCity: "Bengaluru", shootState: "Karnataka", shootDates: "Feb to Apr 2027", remuneration: "Discussed at shortlist", auditionInstructions: "Upload a 90-second Kannada monologue and two recent unedited photos (front and full length).", deadline: d("2026-12-20"), important: ["languages"], minorRole: false },
  { id: "ch_gowri", projectId: "prj_neeli", name: "Gowri, female lead", description: "A planter's daughter who comes back to save her family estate. Strong-willed and warm, with dance sequences.", gender: "female", ageMin: 22, ageMax: 28, heightMinCm: 162, heightMaxCm: 173, bodyTypes: [], appearanceTags: [], languages: ["Kannada"], skills: ["Bharatanatyam", "Horse riding"], experiencePref: "either", shootCity: "Sakleshpur", shootState: "Karnataka", shootDates: "Feb to Apr 2027", remuneration: "Discussed at shortlist", auditionInstructions: "A 90-second Kannada monologue, a 30-second classical dance clip and two recent photos.", deadline: d("2026-12-20"), important: [], minorRole: false },
  { id: "ch_chinnu", projectId: "prj_neeli", name: "Chinnu, niece", description: "A curious nine-year-old who follows Surya everywhere.", gender: "any", ageMin: 9, ageMax: 11, bodyTypes: [], appearanceTags: [], languages: ["Kannada"], skills: [], experiencePref: "either", shootCity: "Sakleshpur", shootState: "Karnataka", shootDates: "Mar 2027, 8 days, daytime only", remuneration: "₹8,000 per day, paid to guardian", auditionInstructions: "A guardian uploads a 30-second video of the child telling a favourite story. A guardian must attend every audition and shoot day.", deadline: d("2026-12-28"), important: [], minorRole: true },
  { id: "ch_asha", projectId: "prj_kadala", name: "Asha, journalist", description: "A Mangaluru reporter who will not let a story go. Supporting lead across eight episodes.", gender: "female", ageMin: 24, ageMax: 32, bodyTypes: [], appearanceTags: [], languages: ["Kannada", "Tulu"], skills: ["Two-wheeler riding"], experiencePref: "experienced", shootCity: "Udupi", shootState: "Karnataka", shootDates: "Jan to Mar 2027", remuneration: "₹15,000 per shoot day", auditionInstructions: "Self-tape the two-page scene in Kannada. Tulu lines are a plus.", deadline: d("2026-12-15"), important: [], minorRole: false },
  { id: "ch_lakshmi", projectId: "prj_ondoorina", name: "Lakshmi, younger sister", description: "The family's youngest daughter, sharp and funny. Long-running recurring role.", gender: "female", ageMin: 20, ageMax: 26, bodyTypes: [], appearanceTags: [], languages: ["Kannada"], skills: [], experiencePref: "fresher", shootCity: "Bengaluru", shootState: "Karnataka", shootDates: "Daily from Jan 2027", remuneration: "Per episode", auditionInstructions: "A 60-second introduction in Kannada and three photos: front, profile, full length.", deadline: d("2026-12-28"), important: [], minorRole: false },
  { id: "ch_meera", projectId: "prj_bisilu", name: "Meera, temple dancer", description: "Dance-led, almost wordless. Six shoot days at Hampi.", gender: "female", ageMin: 20, ageMax: 28, heightMinCm: 157, heightMaxCm: 168, bodyTypes: [], appearanceTags: [], languages: ["Kannada"], skills: ["Bharatanatyam", "Contemporary dance"], experiencePref: "either", shootCity: "Hosapete", shootState: "Karnataka", shootDates: "Feb 2027, 6 days", remuneration: "Honorarium", auditionInstructions: "Two 60-second dance clips: one classical, one contemporary.", deadline: d("2027-01-05"), important: ["skills"], minorRole: false },
];

const artist = (a: Partial<ArtistProfile> & Pick<ArtistProfile, "id" | "displayName" | "dateOfBirth" | "gender" | "city" | "heightCm" | "bodyType">): ArtistProfile => ({
  userId: "u_" + a.id,
  state: "Karnataka",
  willingToTravel: false,
  appearanceTags: [],
  languages: [{ language: "Kannada", proficiency: "native" }],
  skills: [],
  experienceLevel: "fresher",
  credits: [],
  categories: ["feature_film"],
  visibility: "verified_only",
  contactNeedsApproval: true,
  isMinor: false,
  media: [],
  ...a,
});

export const demoArtists: ArtistProfile[] = [
  artist({ id: "art_kavya", userId: "u_kavya", displayName: "Kavya Shetty", displayNameKn: "ಕಾವ್ಯ ಶೆಟ್ಟಿ", dateOfBirth: "2000-06-14", gender: "female", city: "Bengaluru", willingToTravel: true, heightCm: 168, bodyType: "slim", appearanceTags: ["long hair"], languages: [{ language: "Kannada", proficiency: "native" }, { language: "Tulu", proficiency: "fluent" }, { language: "English", proficiency: "fluent" }, { language: "Hindi", proficiency: "conversational" }], skills: ["Bharatanatyam", "Carnatic vocals", "Theatre", "Dubbing"], experienceLevel: "experienced", credits: ["Manjina Mane (TV serial, supporting)", "Hosa Belaku (short film)", "Kaagada Doni (short film)"], categories: ["feature_film", "web_series", "tv_serial"], availableFrom: "2027-01-01", bio: "Actress, Bharatanatyam dancer and Carnatic vocalist. Four years of theatre in Mangaluru.", media: [
    { id: "m_k1", ownerId: "art_kavya", kind: "photo", title: "Headshot, front", url: "/demo/kavya-headshot.jpg", private: false },
    { id: "m_k2", ownerId: "art_kavya", kind: "photo", title: "Full length, saree", url: "/demo/kavya-saree.jpg", private: false },
    { id: "m_k3", ownerId: "art_kavya", kind: "intro_video", title: "Introduction in Kannada", durationSec: 84, private: false },
    { id: "m_k4", ownerId: "art_kavya", kind: "dance", title: "Bharatanatyam, Alarippu", durationSec: 130, private: false },
    { id: "m_k5", ownerId: "art_kavya", kind: "audition", title: "Monologue, Kannada", durationSec: 92, private: true },
  ] }),
  artist({ id: "art_pranav", displayName: "Pranav Hegde", dateOfBirth: "1997-05-01", gender: "male", city: "Mysuru", willingToTravel: true, heightCm: 185, bodyType: "athletic", availableFrom: "2026-12-01", appearanceTags: ["short hair", "cat-shaped eyes"], skills: ["Kalaripayattu", "Horse riding", "Theatre"], experienceLevel: "experienced", credits: ["Three feature films (supporting)"] }),
  artist({ id: "art_rohan", displayName: "Rohan Acharya", dateOfBirth: "1995-08-20", gender: "male", city: "Udupi", willingToTravel: true, heightCm: 180.3, bodyType: "athletic", availableFrom: "2027-01-15", appearanceTags: ["curly hair", "cat-shaped eyes", "beard"], languages: [{ language: "Kannada", proficiency: "fluent" }, { language: "Tulu", proficiency: "native" }], skills: ["Yakshagana", "Stunts", "Swimming"], experienceLevel: "experienced" }),
  artist({ id: "art_karthik", displayName: "Karthik Nayak", dateOfBirth: "1999-03-11", gender: "male", city: "Bengaluru", heightCm: 183, bodyType: "athletic", availableFrom: "2026-12-01", appearanceTags: ["curly hair", "almond eyes"], skills: ["Theatre", "Contemporary dance", "Fight choreography"] }),
  artist({ id: "art_aditya", displayName: "Aditya Rao", dateOfBirth: "2002-01-30", gender: "male", city: "Bengaluru", heightCm: 190.5, bodyType: "athletic", availableFrom: "2027-03-01", appearanceTags: ["short hair", "cat-shaped eyes"], languages: [{ language: "Kannada", proficiency: "fluent" }, { language: "English", proficiency: "fluent" }], skills: ["Modelling", "Cricket"] }),
  artist({ id: "art_vikram", displayName: "Vikram Bhat", dateOfBirth: "2000-09-02", gender: "male", city: "Bengaluru", heightCm: 183, bodyType: "lean", appearanceTags: ["round eyes"], languages: [{ language: "Kannada", proficiency: "conversational" }, { language: "Konkani", proficiency: "native" }], skills: ["Dubbing", "Guitar"], experienceLevel: "experienced" }),
  artist({ id: "art_sanjay", displayName: "Sanjay Patil", dateOfBirth: "1992-07-07", gender: "male", city: "Hubballi", heightCm: 188, bodyType: "athletic", appearanceTags: ["cat-shaped eyes", "moustache"], skills: ["Martial arts"], experienceLevel: "experienced" }),
  artist({ id: "art_ishita", displayName: "Ishita Murthy", dateOfBirth: "2001-11-19", gender: "female", city: "Udupi", willingToTravel: true, heightCm: 163, bodyType: "slim", availableFrom: "2026-12-15", appearanceTags: ["long hair"], languages: [{ language: "Kannada", proficiency: "native" }, { language: "Tulu", proficiency: "fluent" }], skills: ["Bharatanatyam", "Contemporary dance", "Two-wheeler riding"], experienceLevel: "experienced" }),
  artist({ id: "art_meghana", displayName: "Meghana Joshi", dateOfBirth: "1998-04-04", gender: "female", city: "Dharwad", heightCm: 170, bodyType: "athletic", availableFrom: "2027-01-05", appearanceTags: ["long hair"], skills: ["Horse riding", "Modelling"] }),
  artist({ id: "art_tara", displayName: "Tara Gowda", dateOfBirth: "2016-08-10", gender: "female", city: "Hassan", willingToTravel: true, heightCm: 132, bodyType: "slim", isMinor: true, guardianUserId: "u_tara_parent", skills: ["Storytelling"] }),
];

export const demoUsers: User[] = [
  { id: "u_kavya", name: "Kavya Shetty", role: "artist", artistId: "art_kavya" },
  { id: "u_raghav", name: "Raghav Iyengar", role: "filmmaker", orgId: "org_kaveri" },
  { id: "u_admin", name: `${BRAND} admin`, role: "admin" },
];

const t = (iso: string) => d(iso) + "T04:00:00Z";
export const demoApplications: Application[] = [
  { id: "app_1", characterId: "ch_surya", artistId: "art_pranav", mediaIds: [], status: "shortlisted", round: 1, matchSnapshot: 100, createdAt: t("2026-12-08"), updatedAt: t("2026-12-09") },
  { id: "app_2", characterId: "ch_surya", artistId: "art_rohan", mediaIds: [], status: "applied", round: 0, matchSnapshot: 95, createdAt: t("2026-12-10"), updatedAt: t("2026-12-10") },
  { id: "app_3", characterId: "ch_surya", artistId: "art_vikram", mediaIds: [], status: "viewed", round: 0, matchSnapshot: 83, createdAt: t("2026-12-09"), updatedAt: t("2026-12-10") },
  { id: "app_4", characterId: "ch_gowri", artistId: "art_ishita", mediaIds: [], status: "applied", round: 0, matchSnapshot: 90, createdAt: t("2026-12-10"), updatedAt: t("2026-12-10") },
  { id: "app_5", characterId: "ch_lakshmi", artistId: "art_kavya", mediaIds: ["m_k1", "m_k3"], status: "viewed", round: 0, matchSnapshot: 78, createdAt: t("2026-12-05"), updatedAt: t("2026-12-09") },
];

export const demoNotifications: Notification[] = [
  { id: "n1", userId: "u_kavya", kind: "recommendation", text: "A new role fits your profile: Gowri in Neeli Betta.", href: "/artist/calls/ch_gowri", createdAt: t("2026-12-11"), read: false },
  { id: "n2", userId: "u_kavya", kind: "status", text: "Namma Studios viewed your application for Lakshmi in Ondoorina Kathe.", href: "/artist/auditions", createdAt: t("2026-12-09"), read: false },
  { id: "n3", userId: "u_kavya", kind: "announcement", text: "Kaveri Talkies announced a new web series: Mallige.", createdAt: t("2026-12-07"), read: true },
  { id: "n4", userId: "u_raghav", kind: "application", text: "Rohan Acharya applied for Surya (95% match).", href: "/studio/applications?character=ch_surya", createdAt: t("2026-12-10"), read: false },
  { id: "n5", userId: "u_raghav", kind: "application", text: "Ishita Murthy applied for Gowri (90% match).", href: "/studio/applications?character=ch_gowri", createdAt: t("2026-12-10"), read: false },
];

// Discover feed: what users have chosen to show. Demo images are placeholder art.
const dp = (id: string, kind: DiscoverPost["kind"], refId: string, postedBy: string, day: string, likes: string[] = [], paid = false): DiscoverPost => ({ id, kind, refId, postedBy, createdAt: t(day), likes, ...(paid ? { paid } : {}) });
export const demoDiscover: DiscoverPost[] = [
  dp("dp_1", "poster", "prj_neeli", "u_raghav", "2026-12-10", ["u_kavya"]),
  dp("dp_2", "profile", "art_pranav", "u_art_pranav", "2026-12-10", [], true),
  dp("dp_3", "audition", "ch_gowri", "u_raghav", "2026-12-09"),
  dp("dp_4", "photo", "m_k1", "u_kavya", "2026-12-11", ["u_raghav"]),
  dp("dp_5", "poster", "prj_kadala", "u_malnad", "2026-12-08"),
  dp("dp_6", "audition", "ch_meera", "u_hampi", "2026-12-08"),
  dp("dp_7", "profile", "art_ishita", "u_art_ishita", "2026-12-07", [], true),
  dp("dp_8", "audition", "ch_asha", "u_malnad", "2026-12-07"),
  dp("dp_9", "photo", "m_k2", "u_kavya", "2026-12-10", ["u_raghav"]),
  dp("dp_10", "poster", "prj_bisilu", "u_hampi", "2026-12-05"),
  dp("dp_11", "profile", "art_tara", "u_tara_parent", "2026-12-05", [], true), // a minor: must never show
];
