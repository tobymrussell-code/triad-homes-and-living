// SWITCHING BROKERAGES? Edit only this file.
// Replace the name, logo file, office address, disclosure text, and the three
// brokerage-hosted URLs. Nothing else in the codebase needs to change.
const brokerageName = 'HomeSmart';
module.exports = {
  brokerageName,
  brokerageLogoPath: '/assets/homesmart-mark.webp',
  brokerageLogoWidth: 512, brokerageLogoHeight: 512,
  brokerageLogoProvided: true, // Set true after dropping in the exact approved logo.
  brokerageOfficeAddress: null,
  brokeragePostalAddress: null,
  brokerageDisclosure: `Toby Russell is a licensed real estate broker in North Carolina affiliated with ${brokerageName}.`,
  // TODO: Replace null with Toby's verified agent profile or IDX home-search URL
  // after confirming that exact URL loads. Public search on 2026-12-10 did not
  // find a verified profile. Do not guess a URL. While this is null, Search homes
  // stays on the on-site /search/ page.
  homeSearchUrl: null,
  homeValuationUrl: null,
  marketReportUrl: null
};
