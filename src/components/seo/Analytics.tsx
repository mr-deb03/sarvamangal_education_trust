import Script from "next/script";

/**
 * Google Analytics 4 and Google Tag Manager, on every public page (not the admin). Each renders
 * nothing until its ID is set, so only the live site loads them: set in the live site's .env.local
 * (deploy/vps/env.live.example), never on staging or a local copy, whose visits would skew the figures.
 *
 * - NEXT_PUBLIC_GA_ID  (G-…):   GA4 through gtag.js — what records visits.
 * - NEXT_PUBLIC_GTM_ID (GTM-…): the Tag Manager container, for tags added there later (ads, pixels).
 *
 * Don't also add a GA4 tag for the same G- ID inside Tag Manager: every visit would be counted
 * twice. (Checked 11 Dec 2026: the container GTM-KNCHJGKR has no tags yet.) If GA4 moves into
 * Tag Manager one day, remove NEXT_PUBLIC_GA_ID.
 *
 * Both load after the page is interactive, so they stay off the critical path. They share one
 * dataLayer. NEXT_PUBLIC_ values are fixed at build time: change one, then rebuild.
 */
export function Analytics() {
  const gaId = process.env.NEXT_PUBLIC_GA_ID;
  const gtmId = process.env.NEXT_PUBLIC_GTM_ID;
  if (!gaId && !gtmId) return null;

  return (
    <>
      {gtmId ? (
        <>
          <Script id="gtm-init" strategy="afterInteractive">
            {/* Google's Tag Manager bootstrap snippet: code, not website text. */}
            {/* eslint-disable-next-line react/jsx-no-literals */}
            {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtmId}');`}
          </Script>
          {/* Tag Manager's fallback for browsers without JavaScript. */}
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${gtmId}`}
              height="0"
              width="0"
              style={{ display: "none", visibility: "hidden" }}
            />
          </noscript>
        </>
      ) : null}
      {gaId ? (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />
          <Script id="ga4-init" strategy="afterInteractive">
            {/* Google's bootstrap snippet: code, not website text. */}
            {/* eslint-disable-next-line react/jsx-no-literals */}
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}');`}
          </Script>
        </>
      ) : null}
    </>
  );
}
