import { defaultIdentity } from "../copy/defaults";
import type {
  Banner,
  Cause,
  DonationTier,
  Faq,
  SiteSettings,
  Supporter,
  Testimonial,
} from "../types";

/**
 * Seed content for everything on the landing page except events.
 *
 * Facts come from the current website and the trust’s donation-receipt
 * template (registration, PAN and 80G numbers). Items marked CONFIRM are
 * drafts the trust must approve before launch. They are listed in CLAUDE.md
 * under "Content to confirm".
 */

export const seedSettings: SiteSettings = {
  identity: defaultIdentity,
  hero: {
    eyebrow: "Sarvamangal Education Trust · Mumbai · since 2015",
    headlineLines: ["Every child deserves a notebook.", "Every elder deserves a doctor."],
    highlightWords: ["notebook", "doctor"],
    intro:
      "For over a decade our volunteers have run free camps across Maharashtra — medical check-ups, blood drives, notebooks for schoolchildren, career guidance for teenagers. Your gift keeps the next one free.",
  },
  // From the owner, 2 Dec 2026 (they replaced "150+ free camps and drives since 2015", "200+
  // volunteers trained at a single Prarambh camp" and "70 patients seen at one orthopedic camp").
  impactStats: [
    { value: "150+", label: "events completed" },
    { value: "700+", label: "volunteers trained" },
    { value: "5,000+", label: "lives impacted" },
  ],
  // The owner's words (2 Dec 2026); until then the notebook line "तुम शिक्षा को समय दो…".
  notebookQuote: {
    text: "बूँद-बूँद से घड़ा भरता है।",
    translation: "Your small donation can help someone achieve their big dream.",
    note: "Our motive behind every donation",
  },
  donateUrl: "https://donation.sarvamangaleducationtrust.org/",
  whatsappNumber: "918108103856",
  contact: {
    addressLines: [
      "Shop No. 1, Om Niwas (Om Shiv Premises)",
      "Behind Shop No. 1, J.M. Road",
    ],
    locality: "Bhandup West",
    city: "Mumbai",
    state: "Maharashtra",
    postalCode: "400078", // CONFIRM
    phone: "+91 81081 03856",
    email: "sarvamangaledutrust@gmail.com",
  },
  legal: {
    registrationNo: "E-0038125 (GBR)",
    pan: "ABGTS0900E",
    eightyGNo: "ABGTS0900EF20241",
    eightyGDate: "2024-09-13",
  },
  socials: [
    { platform: "facebook", url: "https://www.facebook.com/sarvamangalorg" },
    { platform: "instagram", url: "https://www.instagram.com/sarvamangalorg/" },
    { platform: "x", url: "https://x.com/sarvamangalorg" },
    { platform: "linkedin", url: "https://www.linkedin.com/company/sarvamangalorg/" },
    { platform: "youtube", url: "https://www.youtube.com/@Sarvamangalorg" },
  ],
  // Confirmed by the owner, Nov 2026 (the Easebuzz checkout). Logos come from the CMS only.
  paymentMethods: [{ name: "UPI" }, { name: "RuPay" }, { name: "Visa" }, { name: "Mastercard" }],
};

/**
 * The four causes, in the owner's words (2 Dec 2026, with a Sanskrit line each). The fourth was
 * "Spirituality" until then — the owner doesn't use that word: it is "Mental Health". Its slug stays
 * `spirituality`: it is the cause's id in the donation app (and the API behind it), and only
 * shows in the page's address.
 */
export const seedCauses: Cause[] = [
  {
    slug: "health",
    title: "Health",
    motto: "सर्वे सन्तु निरामयाः",
    tagline: "Care that comes to you",
    summary:
      "For many families, a doctor’s visit means losing a day’s wages, so pain goes unchecked for years. Through free medical camps, bone-density (BMD) tests, check-ups with a surgeon, and blood donation drives, we bring care to their doorstep.",
    linkLabel: "See our health initiatives",
    order: 1,
  },
  {
    slug: "education",
    title: "Education",
    motto: "विद्याधनं सर्वधनप्रधानम्",
    tagline: "Tools, skills and confidence",
    summary:
      "No child should give up on their dreams for want of a basic tool. We give free notebooks and school stationery, run free learning seminars and workshops, and offer scholarships so that students from struggling families can keep learning and reach for the future they deserve.",
    linkLabel: "See our education events",
    order: 2,
  },
  {
    slug: "society",
    title: "Society",
    motto: "परोपकारार्थमिदं शरीरम्",
    tagline: "Cleaner streets, kinder neighbourhoods",
    summary:
      "A caring community begins on our own street. Our volunteers clean local neighbourhoods, plant trees for the next generation, and share food packets and nutritious meals with children who need them most.",
    linkLabel: "See our community drives",
    order: 3,
  },
  {
    slug: "spirituality",
    title: "Mental Health",
    motto: "मन एव मनुष्याणां कारणं बन्धमोक्षयोः",
    tagline: "Calm minds, steady hearts",
    summary:
      "A calm, confident mind can carry a person through anything. Through yoga camps, exam-anxiety seminars for students, and training programmes for young volunteers, we help people find their inner strength.",
    linkLabel: "See our mental health camps",
    order: 4,
  },
];

/**
 * The homepage banners: the words of the owner's three banner pictures (2 Dec 2026; the second set,
 * 2400×770), typed out for screen readers and search engines, in sentence case ("Stationary" in the
 * picture is "stationery" here). The pictures live in the CMS only — like every image, none here.
 * The meal banner goes to Society (owner, 2 Dec 2026): its cause text covers "food packets and
 * nutritious meals".
 */
export const seedBanners: Banner[] = [
  {
    id: "seed-banner-meal",
    title: "While we count our calories, they count",
    titleAccent: "on their next meal.",
    text: "Help us put nutritious food on a child’s plate.",
    causeSlug: "society",
  },
  {
    id: "seed-banner-stationery",
    title: "A small tool will be",
    titleAccent: "enough for them to write their future",
    text: "Donate stationery kits for future achievers",
    causeSlug: "education",
  },
  {
    id: "seed-banner-floor-mats",
    title: "Everyone deserves",
    titleAccent: "a comfortable place to learn",
    text: "Donate floor mats for young learners",
    causeSlug: "education",
  },
];

export const seedTestimonials: Testimonial[] = [
  {
    id: "seed-mahendra-dora",
    quote:
      "I am thrilled to express my heartfelt appreciation for the Sarvamangal Education Trust’s remarkable efforts in shaping young minds through education. As the co-founder of SITH Company, I firmly believe that education is the cornerstone of progress, and Sarvamangal shares this belief wholeheartedly. Their work resonates with our core values, and I am proud to support their mission.",
    name: "Mahendra Dora",
    role: "Co-founder, SITH Company",
    supporterSince: 2015,
    causeSlug: "education",
  },
  {
    id: "seed-samir-shinde",
    quote:
      "It brings me immense joy to support the Sarvamangal Education Trust in promoting spirituality. As the owner of Hayosha Insurance, I’ve always believed in giving back to the community and nurturing people’s spiritual well-being. Their initiatives create spaces for individuals to reconnect with themselves, find solace, and develop a sense of purpose beyond the material.",
    name: "Samir Shinde",
    role: "Owner, Hayosha Insurance",
    supporterSince: 2017,
    causeSlug: "spirituality",
  },
  // CONFIRM: the next two quotes were drafted for the owner (Nov 2026), not given by the
  // supporters — get each one's OK on the wording. Years are from the owner.
  {
    id: "seed-vishal-mehta",
    quote:
      "What I respect most about Sarvamangal is how directly the help reaches people. A free health check-up, a blood donation drive, a notebook in the hands of a child who needed one — the volunteers show up, do the work and keep at it, camp after camp. That kind of steady commitment is rare, and at Nirman Associates we are proud to stand behind it.",
    name: "Vishal Mehta",
    role: "Nirman Associates",
    supporterSince: 2019,
  },
  {
    id: "seed-dakshesh-rairakhwada",
    quote:
      "Sarvamangal shows how much a group of committed volunteers can do for a neighbourhood. From free medical camps to cleanliness drives and seminars that help students face their exams with confidence, every programme is free and reaches the people who need it most. For all of us at DN Interio, supporting the trust is a simple way of giving back to the community we are part of.",
    name: "Dakshesh Rairakhwada",
    role: "DN Interio",
    supporterSince: 2021,
  },
];

// CONFIRM: this list is copied from the current website’s supporters strip.
// Logos are the ones the old site displayed, trimmed and resized.
export const seedSupporters: Supporter[] = [
  {
    id: "seed-sith",
    name: "SITH Company",
    url: "https://sith.co.in",
  },
  {
    id: "seed-sarvam-associates",
    name: "Sarvam Associates",
    url: "https://sarvamassociates.com",
  },
  {
    id: "seed-accenture",
    name: "Accenture",
    url: "https://www.accenture.com",
  },
  {
    id: "seed-microsoft",
    name: "Microsoft",
    url: "https://www.microsoft.com/en-in",
  },
];

// Amounts and outcomes from the owner (2 Dec 2026; they replaced the drafts ₹500 notebooks,
// ₹1,500 check-up, ₹5,000 day of learning). The meal goes to Society: its cause text covers
// "food packets and nutritious meals".
export const seedDonationTiers: DonationTier[] = [
  {
    id: "seed-tier-100",
    amount: 100,
    title: "A4-size notebook for schoolchildren",
    outcome: "Goes towards underprivileged school kids at our next distribution drive.",
    causeSlug: "education",
  },
  {
    id: "seed-tier-250",
    amount: 250,
    title: "A nutritious meal for a day",
    outcome: "Goes towards needy people at our next annadan drive.",
    causeSlug: "society",
  },
  {
    id: "seed-tier-500",
    amount: 500,
    title: "A check-up for an elder",
    outcome: "Covers tests and a doctor’s consultation at a free health check-up event.",
    causeSlug: "health",
  },
  {
    id: "seed-tier-any",
    amount: null,
    title: "Wherever it’s needed most",
    outcome: "Donate what feels right. We’ll put it towards our next events.",
  },
];

export const seedFaqs: Faq[] = [
  {
    id: "seed-faq-80g",
    question: "Is my donation tax-deductible?",
    answer:
      "Yes. Donations to Sarvamangal Education Trust qualify for deduction under Section 80G of the Income Tax Act, 1961 (80G number ABGTS0900EF20241, dated 13 September 2024). Your receipt carries these details — keep it for your tax return.",
  },
  {
    id: "seed-faq-receipt",
    question: "Will I get a receipt?",
    answer:
      "Yes. Every donation made through our donation page gets a receipt with the trust’s registration and 80G details, sent to the email address you give us.",
  },
  {
    id: "seed-faq-nri",
    question: "Can NRIs or people outside India donate?",
    answer:
      "Not at the moment. We can only accept donations from Indian citizens living in India, so we can’t take payments from NRIs or from abroad. You can still help: volunteer at a camp, or share our work with family and friends in India.",
  },
  {
    id: "seed-faq-use",
    question: "How is my donation used?",
    answer:
      "Donations pay for our free camps and drives across health, education, society and mental health. Every camp is recorded on our events page with its date, place and the people it served, so you can see where the work happens.",
  },
  {
    id: "seed-faq-where",
    question: "Where do you run camps?",
    answer:
      "Mostly in Mumbai — Bhandup, Mulund and Ghatkopar — and across Maharashtra, including Pune, Lonavla and Neral. We have also worked in Pali, Rajasthan.",
  },
  {
    id: "seed-faq-volunteer",
    question: "How can I volunteer?",
    answer:
      "Message us on WhatsApp and we’ll get in touch about upcoming camps. Volunteers help run each camp on the ground, from registering visitors to handing out notebooks. No special skills needed.",
  },
  {
    id: "seed-faq-csr",
    question: "Can my company partner with you for CSR?",
    answer:
      "Yes. Write to sarvamangaledutrust@gmail.com or call +91 81081 03856. We’ll share our registration documents and plan a camp with your team, from health check-ups to notebook drives.",
  },
];
