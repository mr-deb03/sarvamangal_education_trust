import type { CollectionConfig } from "payload";

import { adminsOnly, anyone, hiddenFromEditors, signedIn } from "../access";

import { orderField, slugField } from "../fields";
import { revalidateCollection } from "../hooks/revalidate";

export const Causes: CollectionConfig = {
  slug: "causes",
  labels: { singular: "Cause", plural: "Causes" },
  admin: { group: "Content", useAsTitle: "title", defaultColumns: ["title", "motto", "order"], hidden: hiddenFromEditors },
  defaultSort: "order",
  access: { read: anyone, readVersions: signedIn, create: adminsOnly, update: adminsOnly, delete: adminsOnly },
  versions: { maxPerDoc: 25 },
  hooks: revalidateCollection(),
  fields: [
    { name: "title", type: "text", required: true },
    slugField("title", "/causes/"),
    {
      name: "motto",
      label: "Sanskrit line",
      type: "text",
      maxLength: 80,
      admin: {
        description:
          "Shown above the title on the cause cards (homepage and /causes), e.g. “सर्वे सन्तु निरामयाः”. Empty: the cards show the tagline there instead.",
      },
    },
    {
      name: "tagline",
      type: "text",
      required: true,
      maxLength: 48,
      admin: {
        description:
          "A short promise, e.g. “Care that comes to you” — under the cause's name in the Causes menu, and above the title on its own page.",
      },
    },
    {
      name: "summary",
      type: "textarea",
      required: true,
      maxLength: 320,
      admin: { description: "Two or three sentences for the cause cards." },
    },
    {
      name: "linkLabel",
      label: "Card link text",
      type: "text",
      maxLength: 48,
      admin: {
        description:
          "The link at the foot of the card, e.g. “See our health initiatives”. Empty: the card shows how many camps are on the register.",
      },
    },
    { name: "image", label: "Card photo", type: "upload", relationTo: "media", required: true },
    orderField,
  ],
};
