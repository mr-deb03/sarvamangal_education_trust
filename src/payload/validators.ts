/** Field validators shared by collections and globals. */

/**
 * Optional absolute https:// address. Anything else would break links (or the page) on the site.
 * In development only, http://localhost / 127.0.0.1 is allowed too — e.g. Donate URL →
 * http://localhost:5173/ to test against the donation app running locally.
 */
export function httpsUrl(value: string | null | undefined): true | string {
  if (!value) return true;
  const message = "Use the full address, starting with https://";
  try {
    const url = new URL(value);
    if (url.protocol === "https:") return true;
    const local = url.protocol === "http:" && (url.hostname === "localhost" || url.hostname === "127.0.0.1");
    return (local && process.env.NODE_ENV !== "production") || message;
  } catch {
    return message;
  }
}

/** Optional link: an internal path ("/events"), a full https:// address, mailto: or tel:. */
export function linkHref(value: string | null | undefined): true | string {
  if (!value) return true;
  if (/^\/(?!\/)/.test(value) || /^#/.test(value) || /^(mailto|tel):/.test(value)) return true;
  return httpsUrl(value);
}
