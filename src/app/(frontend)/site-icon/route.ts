import { getSiteSettings } from "@/lib/cms";

/**
 * A fixed address for the logo mark, which lives in the CMS (Site settings →
 * Identity): the admin's favicon and its first-account screen point here, since
 * their config can't read the CMS. Redirects to the current upload.
 */
export async function GET(request: Request) {
  const { identity } = await getSiteSettings();
  if (!identity.mark.src) return new Response(null, { status: 404 });
  return Response.redirect(new URL(identity.mark.src, request.url), 307);
}
