module.exports = {
  name: 'Toby Russell', title: 'REALTOR®', license: '305135', licensedSince: '2016',
  phone: '336-203-8961', email: 'tobymrussell@gmail.com',
  origin: (process.env.SITE_ORIGIN || 'https://triadhomesandliving.com').replace(/^http:/, 'https:').replace(/\/$/, ''),
  // The deployment workflow supplies the active hosting origin.
  // Primary public domain: triadhomesandliving.com.
  image: '/assets/toby-headshot.webp', imageWidth: 1280, imageHeight: 1280,
  shareImage: '/assets/triad-homes-social.webp', shareImageWidth: 1200, shareImageHeight: 630,
  formEndpoint: null, // Set an HTTPS POST handler before enabling direct submissions.
  dateModified: '2026-10-30', archiveMigrated: false,
  markets: ['Davidson County', 'Forsyth County', 'Guilford County', 'Randolph County'],
  // Towns and counties already named on the site. No street address.
  placesServed: [
    'Thomasville, North Carolina',
    'Lexington, North Carolina',
    'Davidson County, North Carolina',
    'High Point, North Carolina',
    'Winston-Salem, North Carolina',
    'Greensboro, North Carolina',
    'Archdale, North Carolina',
    'Trinity, North Carolina',
    'Wallburg, North Carolina',
    'Welcome, North Carolina',
    'Kernersville, North Carolina',
    'Midway, North Carolina',
    'Denton, North Carolina',
    'Asheboro, North Carolina',
    'Randolph County, North Carolina'
  ],
  // Profiles already linked on the site, including YouTube and TikTok.
  // The old brokerage profile URL is intentionally omitted.
  profiles: [
    {label: 'Zillow profile', url: 'https://www.zillow.com/profile/tobyrussell'},
    {label: 'Homes.com profile', url: 'https://www.homes.com/real-estate-agents/toby-russell/gy3syxw'},
    {label: 'LinkedIn', url: 'https://www.linkedin.com/in/toby-russell-6baa0678/'},
    {label: 'YouTube', url: 'https://www.youtube.com/@TobyRussell'},
    {label: 'Instagram', url: 'https://www.instagram.com/tobyrussell336_realtor/'},
    {label: 'TikTok', url: 'https://www.tiktok.com/@toby.russell.real'},
    {label: 'Realtor.com profile', url: 'https://www.realtor.com/realestateagents/5cdc61c8a457aa001207b225'}
  ]
};
module.exports.sameAs = module.exports.profiles.map(profile => profile.url);
