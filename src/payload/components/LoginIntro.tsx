import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { Payload } from "payload";

/** The sign-in screen's background: the homepage hero photo from the CMS (Site settings → Homepage hero). */
async function heroPhoto(payload?: Payload) {
  try {
    const settings = payload ? await payload.findGlobal({ slug: "site-settings", depth: 1 }) : null;
    const image = settings?.heroImage;
    return image && typeof image === "object" ? (image.url ?? undefined) : undefined;
  } catch {
    return undefined;
  }
}

/** Above the sign-in form: who this screen is for. */
export async function LoginIntro({ payload }: { payload?: Payload }) {
  const photo = await heroPhoto(payload);
  return (
    <div className="sm-login-intro">
      {/* custom.scss draws it under the ink wash via this variable. */}
      {photo ? <style>{`:root{--sm-login-photo:url(${JSON.stringify(photo)})}`}</style> : null}
      <h1 className="sm-login-intro__title">Sign in to update the website</h1>
      <p className="sm-login-intro__text">Camps, photos, the live ticker and the appeal — for the Sarvamangal team.</p>
    </div>
  );
}

/** Under the sign-in form (admin.components.afterLogin): a way back for visitors who landed here. */
export function LoginFooter() {
  return (
    <p className="sm-login-footer">
      <Link href="/" prefetch={false}>
        <ArrowLeft aria-hidden size={15} />
        Back to the website
      </Link>
    </p>
  );
}
