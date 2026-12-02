import type { CollectionConfig } from "payload";

import { adminsOnly, anyone, hiddenFromEditors, signedIn } from "../access";

import { orderField } from "../fields";
import { revalidateCollection } from "../hooks/revalidate";
import { httpsUrl } from "../validators";

/** Smaller collections that only feed the homepage. */

export const DonationTiers: CollectionConfig = {
  slug: "donation-tiers",
  labels: { singular: "Donation amount", plural: "Donation amounts" },
  admin: { group: "Homepage", useAsTitle: "title", defaultColumns: ["amount", "title", "order"], hidden: hiddenFromEditors },
  defaultSort: "order",
  access: { read: anyone, readVersions: signedIn, create: adminsOnly, update: adminsOnly, delete: adminsOnly },
  versions: { maxPerDoc: 25 },
  hooks: revalidateCollection(),
  fields: [
    {
      name: "amount",
      label: "Amount (₹)",
      type: "number",
      min: 1,
      admin: { description: "Leave empty for a “choose your own amount” option." },
    },
    { name: "title", type: "text", required: true, maxLength: 40, admin: { description: "e.g. “A free check-up”" } },
    {
      name: "outcome",
      label: "What it does",
      type: "textarea",
      required: true,
      maxLength: 140,
      admin: { description: "Only promise what the accounts can show." },
    },
    { name: "cause", type: "relationship", relationTo: "causes" },
    orderField,
  ],
};

export const Banners: CollectionConfig = {
  slug: "banners",
  labels: { singular: "Banner", plural: "Banners" },
  admin: {
    group: "Homepage",
    useAsTitle: "title",
    defaultColumns: ["title", "cause", "order"],
    description:
      "The banners that open the homepage, turning one after another in this order. Each is a finished banner picture; clicking anywhere on it opens the donation page.",
  },
  defaultSort: "order",
  access: { read: anyone, readVersions: signedIn, create: signedIn, update: signedIn, delete: signedIn },
  versions: { maxPerDoc: 25 },
  hooks: revalidateCollection(),
  fields: [
    {
      name: "photo",
      label: "Banner picture",
      type: "upload",
      relationTo: "media",
      admin: {
        description:
          "The finished banner — photo on the left, words and button on the right, in one picture: 2400 × 770 (or at least 1920 × 616). Computers show it across the page (a little of the photo's left edge may be cut). Phones show only its left part, the photo, large, with the words below typed out from the fields here — so keep the photo in the left 40% and the main person away from the far left. A banner without a picture isn't shown.",
      },
    },
    {
      name: "title",
      label: "Headline",
      type: "text",
      required: true,
      maxLength: 80,
      admin: {
        description:
          "The banner's words, typed out: phones show them under the photo, and screen readers and Google read them (they can't read a picture). The first part, in dark blue, e.g. “While we count our calories, they count”",
      },
    },
    {
      name: "titleAccent",
      label: "Headline, second part (in red)",
      type: "text",
      maxLength: 80,
      admin: { description: "The rest of the headline, as on the banner; in red, on its own line on phones. e.g. “on their next meal.”" },
    },
    {
      name: "text",
      label: "Line under the headline",
      type: "textarea",
      maxLength: 140,
      admin: { description: "As on the banner." },
    },
    {
      name: "cause",
      type: "relationship",
      relationTo: "causes",
      admin: {
        description: "The banner opens the donation page with this cause chosen. Leave empty for a general donation.",
      },
    },
    orderField,
  ],
};

export const Testimonials: CollectionConfig = {
  slug: "testimonials",
  labels: { singular: "Testimonial", plural: "Testimonials" },
  admin: { group: "Homepage", useAsTitle: "name", defaultColumns: ["name", "role", "supporterSince"] },
  defaultSort: "order",
  access: { read: anyone, readVersions: signedIn, create: signedIn, update: signedIn, delete: signedIn },
  versions: { maxPerDoc: 25 },
  hooks: revalidateCollection(),
  fields: [
    { name: "quote", type: "textarea", required: true, maxLength: 600 },
    {
      type: "row",
      fields: [
        { name: "name", type: "text", required: true, admin: { width: "50%" } },
        { name: "role", type: "text", admin: { width: "50%", description: "e.g. “Co-founder, SITH Company”" } },
      ],
    },
    { name: "supporterSince", label: "Supporter since (year)", type: "number", min: 2015, max: 2100 },
    { name: "cause", type: "relationship", relationTo: "causes" },
    {
      name: "photo",
      type: "upload",
      relationTo: "media",
      admin: {
        description: "A clear photo of the person's face — square works best. Without one, their initials show.",
      },
    },
    orderField,
  ],
};

export const Supporters: CollectionConfig = {
  slug: "supporters",
  labels: { singular: "Supporter", plural: "Supporters" },
  admin: { group: "Homepage", useAsTitle: "name", defaultColumns: ["name", "url", "order"] },
  defaultSort: "order",
  access: { read: anyone, readVersions: signedIn, create: signedIn, update: signedIn, delete: signedIn },
  versions: { maxPerDoc: 25 },
  hooks: revalidateCollection(),
  fields: [
    { name: "name", type: "text", required: true },
    {
      name: "url",
      label: "Website",
      type: "text",
      admin: { description: "Full address, e.g. https://sith.co.in" },
      validate: httpsUrl,
    },
    {
      name: "logo",
      type: "upload",
      relationTo: "media",
      admin: { description: "Square logo with a transparent background works best." },
    },
    orderField,
  ],
};

export const Faqs: CollectionConfig = {
  slug: "faqs",
  labels: { singular: "FAQ", plural: "FAQs" },
  admin: { group: "Homepage", useAsTitle: "question", defaultColumns: ["question", "order"] },
  defaultSort: "order",
  access: { read: anyone, readVersions: signedIn, create: signedIn, update: signedIn, delete: signedIn },
  versions: { maxPerDoc: 25 },
  hooks: revalidateCollection(),
  fields: [
    { name: "question", type: "text", required: true },
    { name: "answer", type: "textarea", required: true },
    orderField,
  ],
};
