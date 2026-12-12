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
  // Toby supplied this search URL on 2026-12-12. Ampersands are escaped when the link is rendered.
  homeSearchUrl: 'https://tobyrussell.northgroupre.com/index.php?advanced=1&display=&min=0&max=100000000&beds=0&baths=0&types%5B%5D=2&types%5B%5D=3&types%5B%5D=5&types%5B%5D=31&types%5B%5D=8&types%5B%5D=12&types%5B%5D=18&types%5B%5D=20&statuses%5B%5D=0&statuses%5B%5D=57&minfootage=&maxfootage=&minacres=0&maxacres=0&yearbuilt=0&maxyearbuilt=0&walkscore=0&keywords=&sortby=listings.listingdate+DESC&rtype=map&polygons%5B%5D=-80.70676803588869%2C36.53438128672946%2C-79.12620301125573%2C36.529007593064506%2C-79.13431401131676%2C35.588992557567806%2C-80.71033000946045%2C35.5916972074662%2C-80.70676803588869%2C36.53438128672946',
  homeValuationUrl: null,
  marketReportUrl: null
};
