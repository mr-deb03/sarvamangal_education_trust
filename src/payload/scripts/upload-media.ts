/**
 * Copies the photos this database uses from media/ (local disk) into Vercel Blob, so a copy of
 * this database works on Vercel. `npm run media:upload`, with BLOB_READ_WRITE_TOKEN set to the
 * production store's token (Vercel → Storage → the Blob store → .env.local tab):
 *
 *   PowerShell:  $env:BLOB_READ_WRITE_TOKEN="vercel_blob_rw_…"; npm run media:upload
 *
 * Every Media record's file and its sizes (thumbnail, og…) go to the store's root under their own
 * names, where the Vercel Blob adapter (payload.config.ts) looks for them. Files already in the
 * store are skipped, so it's safe to run again after an interruption. Reads the database in
 * DATABASE_URI (local) and never changes it.
 */
import fs from "node:fs/promises";
import path from "node:path";

import config from "@payload-config";
import { list, put } from "@vercel/blob";
import { getPayload } from "payload";

const token = process.env.BLOB_READ_WRITE_TOKEN;
if (!token) {
  console.error("Set BLOB_READ_WRITE_TOKEN to the production Blob store's token first.");
  process.exit(1);
}

const MEDIA_DIR = path.resolve(process.cwd(), "media");
const ONE_YEAR = 60 * 60 * 24 * 365; // the adapter's default Cache-Control for uploads
const PARALLEL = 6;

type MediaDoc = {
  filename?: string | null;
  mimeType?: string | null;
  sizes?: Record<string, { filename?: string | null; mimeType?: string | null } | undefined>;
};

const payload = await getPayload({ config });
const { docs } = await payload.find({ collection: "media", depth: 0, limit: 0, pagination: false });

// Every file the database points at, once.
const files = new Map<string, string>();
for (const doc of docs as unknown as MediaDoc[]) {
  if (doc.filename) files.set(doc.filename, doc.mimeType || "application/octet-stream");
  for (const size of Object.values(doc.sizes ?? {})) {
    if (size?.filename) files.set(size.filename, size.mimeType || doc.mimeType || "application/octet-stream");
  }
}

// What the store already has.
const existing = new Set<string>();
let cursor: string | undefined;
do {
  const page = await list({ token, cursor, limit: 1000 });
  for (const blob of page.blobs) existing.add(blob.pathname);
  cursor = page.hasMore ? page.cursor : undefined;
} while (cursor);

const todo = [...files].filter(([name]) => !existing.has(name));
console.log(`${docs.length} media records, ${files.size} files: ${files.size - todo.length} already in Blob, ${todo.length} to upload.`);

let done = 0;
const failed: string[] = [];
async function worker() {
  for (let next = todo.shift(); next; next = todo.shift()) {
    const [name, contentType] = next;
    try {
      const body = await fs.readFile(path.join(MEDIA_DIR, name));
      await put(name, body, {
        access: "public",
        addRandomSuffix: false,
        allowOverwrite: true,
        cacheControlMaxAge: ONE_YEAR,
        contentType,
        token,
      });
      done++;
      if (done % 50 === 0) console.log(`  ${done} uploaded…`);
    } catch (err) {
      failed.push(`${name}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }
}
await Promise.all(Array.from({ length: PARALLEL }, worker));

console.log(`Uploaded ${done}.`);
if (failed.length) {
  console.error(`${failed.length} failed (run again to retry):\n  ${failed.slice(0, 20).join("\n  ")}`);
  process.exit(1);
}
process.exit(0);
