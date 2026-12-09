// Analytics (brief §11; owner, 2026-12-09: "turn on analytics"). Google Analytics 4 and Microsoft Clarity, loaded only
// after the visitor allows them in the consent banner (src/components/ConsentBanner.astro, src/scripts/consent.ts).
//
// OFF until both conditions hold:
//   1. the IDs below are set (from the hotel's own GA4 property and Clarity project; nothing is invented here), and
//   2. the lawyer-reviewed Privacy and Cookie Policies are published (a production build refuses analytics without the
//      Cookie Policy page: see BaseLayout.astro).
// With both IDs empty, no banner, no script and no request to Google or Microsoft exists on any page.
//
// The IDs can also come from the build environment (PUBLIC_GA4_ID, PUBLIC_CLARITY_ID), e.g. GitHub Actions variables.
const env = import.meta.env;
export const analyticsConfig = {
  /** GA4 measurement ID, e.g. "G-XXXXXXXXXX" (TBC: owner to supply). */
  ga4MeasurementId: (env.PUBLIC_GA4_ID as string | undefined) || '',
  /** Microsoft Clarity project ID, e.g. "abcd1234ef" (TBC: owner to supply). */
  clarityProjectId: (env.PUBLIC_CLARITY_ID as string | undefined) || '',
};
export const analyticsEnabled = Boolean(analyticsConfig.ga4MeasurementId || analyticsConfig.clarityProjectId);
