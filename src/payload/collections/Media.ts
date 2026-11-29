import path from "path";
import { fileURLToPath } from "url";

import type { CollectionConfig } from "payload";

import { anyone, signedIn } from "../access";

import { revalidateCollection } from "../hooks/revalidate";

const dirname = path.dirname(fileURLToPath(import.meta.url));

export const Media: CollectionConfig = {
  slug: "media",
  labels: { singular: "Photo", plural: "Photos & logos" },
  admin: { group: "Content", description: "Every photo and logo used on the site." },
  access: { read: anyone, create: signedIn, update: signedIn, delete: signedIn },
  // Photos appear everywhere, so a change refreshes all cached content.
  hooks: revalidateCollection(),
  upload: {
    // Local disk in development. For a serverless host, add a storage adapter
    // (@payloadcms/storage-s3 or storage-vercel-blob) — see CLAUDE.md.
    staticDir: path.resolve(dirname, "../../../media"),
    // Raster formats only: an SVG can carry script and is served from the admin's own origin.
    mimeTypes: ["image/jpeg", "image/png", "image/webp", "image/avif"],
    focalPoint: true,
    // Every upload is stored as WebP, no wider than the widest size the site draws
    // (images.deviceSizes tops out at 1920); next/image does the per-device resizing.
    resizeOptions: { width: 1920, withoutEnlargement: true },
    formatOptions: { format: "webp", options: { quality: 80, effort: 5 } },
    imageSizes: [
      { name: "thumbnail", width: 480, formatOptions: { format: "webp", options: { quality: 75 } } },
      // For link previews (WhatsApp, Facebook, LinkedIn): JPEG, because not every
      // platform shows WebP previews. Visitors never download this one.
      {
        name: "og",
        width: 1200,
        height: 630,
        position: "centre",
        withoutEnlargement: false,
        formatOptions: { format: "jpeg", options: { quality: 80, mozjpeg: true } },
      },
    ],
    adminThumbnail: "thumbnail",
  },
  fields: [
    {
      name: "alt",
      label: "Describe the photo",
      type: "text",
      required: true,
      maxLength: 160,
      admin: {
        description:
          "What a blind visitor (and Google) should know, e.g. “A doctor checks an elderly woman’s knee at the free orthopedic camp”.",
      },
    },
  ],
};
