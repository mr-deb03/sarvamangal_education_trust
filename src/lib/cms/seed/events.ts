import type { CampEvent, CauseRef } from "../types";
import { eventStories, type StoryBlock } from "./event-stories";

/**
 * Every event published on the old WordPress site (35, Jan 2016 – Jun 2026),
 * captured Nov 2026. Used when no database is configured, and loaded
 * into Payload by `npm run seed`.
 *
 * Slugs match the old WordPress URLs exactly (typos included, e.g.
 * "distrbution") so `/old-slug/` can 308 to `/events/old-slug`.
 * Causes were assigned from each event page; Prarambh is filed under
 * Spirituality (now Mental Health) because its page lists it there.
 */

const WP = "https://sarvamangaleducationtrust.org/wp-content/uploads";

const health: CauseRef = { slug: "health", title: "Health" };
const education: CauseRef = { slug: "education", title: "Education" };
const society: CauseRef = { slug: "society", title: "Society" };
// Shown as "Mental Health" since 2 Dec 2026 (owner); the slug stays: the donation app knows the cause by it.
const mentalHealth: CauseRef = { slug: "spirituality", title: "Mental Health" };

type Row = Omit<CampEvent, "id" | "coverImage"> & { image: string; imageAlt?: string };

const rows: Row[] = [
  {
    slug: "world-environment-day-2026",
    title: "World Environment Day 2026",
    startDate: "2026-06-05",
    cause: society,
    city: "Mumbai",
    state: "Maharashtra",
    image: `${WP}/2026/06/World-Environment-Day-img-15-scaled.webp`,
    imageAlt: "Volunteers collect dry waste from shops on World Environment Day",
  },
  {
    slug: "career-guidance-seminar-16-may-2026",
    title: "Career Guidance Seminar",
    startDate: "2026-05-16",
    cause: education,
    state: "Maharashtra",
    image: `${WP}/2025/08/WhatsApp-Image-2025-08-01-at-7.26.18-PM.jpeg`,
  },
  {
    slug: "coding-with-kids-22nd-feb-2026",
    title: "Coding with Kids",
    startDate: "2026-02-22",
    cause: education,
    state: "Maharashtra",
    image: `${WP}/2026/03/Coding-with-Kids-img-scaled-e1772623533889.webp`,
  },
  {
    slug: "free-orthopedic-checkup-camp-22-feb-2026",
    title: "Free Orthopedic Checkup Camp",
    startDate: "2026-02-22",
    cause: health,
    city: "Mumbai",
    state: "Maharashtra",
    summary:
      "Free orthopedic consultations for all ages, led by Dr. Vipul Shet, to catch bone, joint and muscle problems early — with special attention to back, knee and hip pain.",
    beneficiaries: { count: 70, label: "patients" },
    partners: ["Aurum Multispeciality Clinic"],
    image: `${WP}/2026/02/Free-Orthopedic-Checkup-Camp-img-06-scaled.jpg`,
    imageAlt: "A doctor writes notes for an elderly patient during a free orthopedic consultation",
  },
  {
    slug: "exam-anxiety-seminar-10-feb-2026",
    title: "Exam Anxiety Seminar",
    startDate: "2026-02-10",
    cause: education,
    state: "Maharashtra",
    image: `${WP}/2026/02/Exam-Anxiety-Seminar-img-3.jpg`,
  },
  {
    slug: "free-pouch-distribution-pune-maharashtra-31-jan-2026",
    title: "Free Pouch Distribution",
    startDate: "2026-01-31",
    cause: society,
    locality: "Pabal",
    city: "Pune",
    state: "Maharashtra",
    summary:
      "A visit to a residential school for specially-abled boys in Pabal — less about the pouches, more about spreading smiles and making the children feel included.",
    image: `${WP}/2026/02/Free-Pouch-Distribution-img-05-scaled.jpg`,
  },
  {
    slug: "free-pouch-distribution-25-jan-2026",
    title: "Free Pouch Distribution",
    startDate: "2026-01-25",
    cause: society,
    state: "Maharashtra",
    image: `${WP}/2026/02/Free-Pouch-Distribution-1-scaled-e1770207450955.jpg`,
  },
  {
    slug: "exam-anxiety-seminar-20-jan-2026",
    title: "Exam Anxiety Seminar",
    startDate: "2026-01-20",
    cause: education,
    state: "Maharashtra",
    image: `${WP}/2026/02/Exam-Anxiety-Career-Guidance-Seminar-img-1-scaled.jpg`,
  },
  {
    slug: "free-orthopedic-checkup-camp-28-dec-2025",
    title: "Free Orthopedic Checkup Camp",
    startDate: "2025-12-28",
    cause: health,
    city: "Mumbai",
    state: "Maharashtra",
    image: `${WP}/2026/02/Free-Orthopedic-Checkup-Camp-img-7-scaled.jpg`,
  },
  {
    slug: "coding-with-kids-21st-dec-2025",
    title: "Coding with Kids",
    startDate: "2025-12-21",
    cause: education,
    state: "Maharashtra",
    image: `${WP}/2026/03/Coding-with-Kids-img-01-1.webp`,
  },
  {
    slug: "free-bmdbone-mineral-density-checkup-camp-14-dec-2025",
    title: "Free Bone Mineral Density (BMD) Checkup Camp",
    startDate: "2025-12-14",
    cause: health,
    state: "Maharashtra",
    image: `${WP}/2026/03/Free-Medical-Checkup-img.jpg`,
  },
  {
    slug: "free-notebook-distrbution-december-2025",
    title: "Free Notebook Distribution",
    startDate: "2025-12-10",
    cause: education,
    state: "Maharashtra",
    image: `${WP}/2026/03/Free-Note-Book-Distribution-img-01.webp`,
  },
  {
    slug: "medical-checkup-camp-30-nov-2025",
    title: "Medical Checkup Camp",
    startDate: "2025-11-30",
    cause: health,
    city: "Mumbai",
    state: "Maharashtra",
    image: `${WP}/2025/12/IMG_20251130_122342145_HDR-scaled.jpg`,
  },
  {
    slug: "free-notebook-distrbution-november-2025",
    title: "Free Notebook Distribution on Children’s Day",
    startDate: "2025-11-14",
    cause: education,
    state: "Maharashtra",
    image: `${WP}/2025/11/Sarvamangal-Notebook-Distribution-Nov-2025.jpg`,
    imageAlt: "Children hold up Sarvamangal notebooks on Children’s Day",
  },
  {
    slug: "coding-with-kids-17th-oct-2025",
    title: "Coding with Kids",
    startDate: "2025-10-17",
    cause: education,
    state: "Maharashtra",
    image: `${WP}/2026/03/Coding-with-kids-img-11-2.webp`,
  },
  {
    slug: "international-literacy-day-2025",
    title: "International Literacy Day 2025",
    startDate: "2025-09-08",
    cause: education,
    state: "Maharashtra",
    image: `${WP}/2025/09/IMG_0543-scaled.jpg`,
  },
  {
    slug: "clay-modeling-competition-2025",
    title: "Clay Modelling Competition 2025",
    startDate: "2025-08-28",
    cause: education,
    city: "Pali",
    state: "Rajasthan",
    image: `${WP}/2025/09/WhatsApp-Image-2025-09-09-at-2.28.37-PM-1-scaled.jpeg`,
  },
  {
    slug: "blood-donation-camp-2025",
    title: "Blood Donation Camp 2025",
    startDate: "2025-08-23",
    cause: health,
    city: "Mumbai",
    state: "Maharashtra",
    image: `${WP}/2026/08/Blood-Donation-Camp-2025-9.jpeg`,
  },
  {
    slug: "medical-checkup-camp-27-july-2025",
    title: "Medical Checkup Camp",
    startDate: "2025-07-27",
    cause: health,
    state: "Maharashtra",
    image: `${WP}/2025/08/WhatsApp-Image-2025-07-27-at-12.17.10-PM.jpeg`,
  },
  {
    slug: "yoga-day-session-2025",
    title: "Yoga Day Session 2025",
    startDate: "2025-06-21",
    cause: mentalHealth,
    state: "Maharashtra",
    image: `${WP}/2025/07/IMG_9501-scaled.jpg`,
  },
  {
    slug: "medical-checkup-camp-15-june-2025",
    title: "Medical Checkup Camp",
    startDate: "2025-06-15",
    cause: health,
    state: "Maharashtra",
    image: `${WP}/2025/07/WhatsApp-Image-2025-06-15-at-14.09.59.jpeg`,
  },
  {
    slug: "medical-checkup-camp-8-june-2025",
    title: "Medical Checkup Camp",
    startDate: "2025-06-08",
    cause: health,
    state: "Maharashtra",
    image: `${WP}/2025/07/WhatsApp-Image-2025-06-08-at-12.16.35.jpeg`,
  },
  {
    slug: "waste-management-drive-2025",
    title: "Waste Management Drive 2025",
    startDate: "2025-06-05",
    cause: society,
    city: "Mumbai",
    state: "Maharashtra",
    image: `${WP}/2025/07/IMG_5069-scaled.jpg`,
  },
  {
    slug: "career-guidance-seminar-19-april-2025",
    title: "Career Guidance Seminar",
    startDate: "2025-04-19",
    cause: education,
    state: "Maharashtra",
    image: `${WP}/2025/08/WhatsApp-Image-2025-08-01-at-7.26.18-PM.jpeg`,
  },
  {
    slug: "medical-checkup-camp-1-sept-2024",
    title: "Medical Checkup Camp 2024",
    startDate: "2024-09-01",
    cause: health,
    state: "Maharashtra",
    image: `${WP}/2025/03/TL9_0423-min-scaled.jpg`,
  },
  {
    slug: "blood-donation-camp-2024",
    title: "Blood Donation Camp 2024",
    startDate: "2024-08-31",
    cause: health,
    venue: "R.R. Education Trust Hall, MHADA Colony",
    locality: "Mulund East",
    city: "Mumbai",
    state: "Maharashtra",
    timeLabel: "8 am – 8 pm",
    partners: ["Jupiter Hospital", "Wagle Estate Doctors Association"],
    image: `${WP}/2025/03/TL9_0633-min-scaled.jpg`,
    imageAlt: "Smiling donors give blood at the Sarvamangal blood donation camp",
  },
  {
    slug: "tree-plantation-program-2024",
    title: "Tree Plantation Program 2024",
    startDate: "2024-08-30",
    cause: society,
    city: "Mumbai",
    state: "Maharashtra",
    image: `${WP}/2025/03/TL9_0276-scaled.jpg`,
  },
  {
    slug: "meri-maati-mera-desh",
    title: "Meri Maati Mera Desh",
    startDate: "2023-08-15",
    cause: society,
    state: "Maharashtra",
    image: `${WP}/2023/08/WhatsApp-Image-2023-08-16-at-12.54.45.jpg`,
  },
  {
    slug: "prarambh-2",
    title: "Prarambh 2 — volunteer training camp",
    startDate: "2023-04-14",
    cause: mentalHealth,
    city: "Lonavla",
    state: "Maharashtra",
    summary:
      "Two days of training, team-building, storytelling, yoga and meditation that prepared our volunteers for the camps ahead.",
    beneficiaries: { count: 200, label: "volunteers", approximate: true },
    image: `${WP}/2023/08/WhatsApp-Image-2023-08-26-at-16.23.31-3.webp`,
  },
  {
    slug: "prarambh-1",
    title: "Prarambh 1 — volunteer training camp",
    startDate: "2022-09-24",
    cause: mentalHealth,
    city: "Neral",
    state: "Maharashtra",
    image: `${WP}/2023/08/WhatsApp-Image-2023-08-26-at-16.19.30.webp`,
  },
  {
    slug: "blood-donation-camp-2020",
    title: "Blood Donation Camp 2020",
    startDate: "2020-10-11",
    cause: health,
    state: "Maharashtra",
    image: `${WP}/2023/08/IMG_0405.webp`,
  },
  {
    slug: "swachh-bharat-camp-2019",
    title: "Swachh Bharat Camp 2019",
    startDate: "2019-12-15",
    cause: society,
    state: "Maharashtra",
    image: `${WP}/2023/08/IMG_7221.webp`,
  },
  {
    slug: "exam-anxiety-seminars-ghatkopar",
    title: "Exam Anxiety Seminars 2018",
    startDate: "2018-01-16",
    cause: education,
    locality: "Ghatkopar",
    city: "Mumbai",
    state: "Maharashtra",
    image: `${WP}/2023/08/IMG_6876.webp`,
  },
  {
    slug: "exam-anxiety-seminars-mulund",
    title: "Exam Anxiety Seminars 2017",
    startDate: "2017-02-10",
    cause: education,
    locality: "Mulund",
    city: "Mumbai",
    state: "Maharashtra",
    image: `${WP}/2023/08/IMG_0011-2.webp`,
  },
  {
    slug: "exam-anxiety-seminars-bhandup",
    title: "Exam Anxiety Seminars 2016",
    startDate: "2016-01-28",
    cause: education,
    locality: "Bhandup",
    city: "Mumbai",
    state: "Maharashtra",
    image: `${WP}/2023/08/IMG_6739.webp`,
  },
];

const escapeHtml = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** The old page's write-up as HTML, the same shape the CMS's rich text renders to. */
function storyHtml(blocks: StoryBlock[]) {
  return blocks
    .map((b) =>
      b.type === "p" || b.type === "h2"
        ? `<${b.type}>${escapeHtml(b.text)}</${b.type}>`
        : `<${b.type}>${b.items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</${b.type}>`,
    )
    .join("");
}

// No "@/" imports here: next.config.ts loads this file for the old-URL redirects.
export const seedEvents: CampEvent[] = rows.map(({ image, imageAlt, ...event }) => {
  const story = eventStories[event.slug];
  const where = event.locality ?? event.city;
  return {
    ...event,
    id: `seed-${event.slug}`,
    coverImage: { src: image, alt: imageAlt ?? `${event.title} — Sarvamangal Education Trust` },
    bodyHtml: story && story.blocks.length > 0 ? storyHtml(story.blocks) : undefined,
    gallery: story?.photos.map((photo, i, all) => ({
      ...photo,
      alt: `${event.title}${where ? ` in ${where}` : ""} — photo ${i + 1} of ${all.length}`,
    })),
  };
});
