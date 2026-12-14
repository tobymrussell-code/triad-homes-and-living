import { createServer } from 'node:http';
import { clientScript, formPage, mapScript, planPage, shortlistPage } from './move-plan-app/views.mjs';
import { extractListingPhoto, isListingImage } from './move-plan-app/core.mjs';

const listingPage = 'https://tobyrussell.northgroupre.com/property/104-1238052-170-virginia-dare-drive-lexington-NC-27295';
const listingHtml = '<!doctype html><head><meta property="og:image" content="https://d36xftgacqn2p.cloudfront.net/listingphotos104/1238052-1.jpg?v=1797024401"></head><body></body>';
const pulledPhoto = extractListingPhoto(listingHtml, listingPage);

const id = 'a'.repeat(64);
const workplace = { lat: 36.1199, lon: -80.0737, label: 'Kernersville, NC', input: 'Kernersville, NC' };
const search = { lat: 36.0998, lon: -80.2441, label: 'Winston-Salem, NC' };
const stop = { lat: 36.102, lon: -80.224, input: 'Example grocery', label: 'Example grocery, Winston-Salem' };
const tripGuide = {
  origin: workplace, originKind: 'work', search, searchKind: 'city',
  commute: {
    miles: 10.7, minutes: 16,
    path: { type: 'LineString', coordinates: [
      [search.lon, search.lat], [-80.225, 36.103], [-80.194, 36.102],
      [-80.156, 36.107], [-80.104, 36.115], [workplace.lon, workplace.lat]
    ] }
  },
  destinations: [
    { ...stop, kind: 'place', name: stop.input, miles: 9.4, minutes: 14 }
  ]
};
const areas = [
  {
    id: 'west', label: 'A', group: 'Your preferred city', title: 'West Winston-Salem', city: 'Winston-Salem',
    reason: 'About 16 minutes to work, past your 15-minute target. Example grocery is about 12 minutes away. $285,000 reference home, under your $350,000 budget.',
    note: 'A reference home on the west side of the city you named.',
    price: 285000, beds: 3, sqft: 1600, acres: 0.35, address: '100 Example Lane, Winston-Salem, NC',
    lat: 36.09, lon: -80.31,
    workRoute: { minutes: 16, miles: 10.7 },
    stops: [{ label: 'Example grocery', minutes: 12, miles: 6.2 }],
    path: { type: 'LineString', coordinates: [[-80.31, 36.09], [-80.22, 36.10], [workplace.lon, workplace.lat]] }
  },
  {
    id: 'edge', label: 'B', group: 'Also worth a look', title: 'Closer to Kernersville', city: 'Kernersville',
    reason: 'Shorter drive to work than the other reference home (8 min versus 16 min). $310,000 reference home, under your $350,000 budget.',
    note: 'A second area, based on the reference home closer to work.',
    price: 310000, beds: 3, sqft: 1700, acres: 0.4, address: '200 Example Road, Kernersville, NC',
    lat: 36.112, lon: -80.09,
    workRoute: { minutes: 8, miles: 4.1 },
    stops: [{ label: 'Example grocery', minutes: 18, miles: 11 }],
    path: { type: 'LineString', coordinates: [[-80.09, 36.112], [workplace.lon, workplace.lat]] }
  }
];
const openAreas = [
  { id: 'ws', label: 'A', group: 'Suggested area', title: 'Winston-Salem reference', city: 'Winston-Salem', reason: 'About 16 minutes to work. Example grocery is about 12 minutes away. $285,000 reference home, under your $350,000 budget.', note: 'Highest ranked from the reference homes on file.', price: 285000, beds: 3, sqft: 1600, acres: 0.35, address: '100 Example Lane, Winston-Salem, NC', lat: 36.09, lon: -80.31, workRoute: { minutes: 16, miles: 10.7 }, stops: [{ label: 'Example grocery', minutes: 12 }] },
  { id: 'kv', label: 'B', group: 'Suggested area', title: 'Kernersville reference', city: 'Kernersville', reason: 'Shorter drive to work than the other reference home (8 min versus 16 min). $310,000 reference home, under your $350,000 budget.', note: 'Reference home closer to the workplace.', price: 310000, beds: 3, sqft: 1700, acres: 0.4, address: '200 Example Road, Kernersville, NC', lat: 36.112, lon: -80.09, workRoute: { minutes: 8, miles: 4.1 }, stops: [{ label: 'Example grocery', minutes: 18 }] },
  { id: 'tv', label: 'C', group: 'Suggested area', title: 'Thomasville reference', city: 'Thomasville', reason: 'About 28 minutes to work, inside your 30-minute target. $265,000 reference home, under your $350,000 budget.', note: 'Reference home with the lowest price on file.', price: 265000, beds: 3, sqft: 1500, acres: 0.5, address: '300 Example Street, Thomasville, NC', lat: 35.88, lon: -80.08, workRoute: { minutes: 28, miles: 18.4 }, stops: [{ label: 'Example grocery', minutes: 24 }] }
];
const openId = 'b'.repeat(64);
const openLead = {
  id: openId, status: 'DRAFT',
  data: JSON.stringify({
    firstname: 'alex',
    buyer_guide__area_of_interest: 'not sure',
    buyer_guide__work_address_or_city: 'Kernersville, NC',
    buyer_guide__maximum_commute_minutes: '30',
    buyer_guide___maximum_home_budget: '350000',
    buyer_guide__minimum_bedrooms: '3',
    buyer_guide__home_type: 'Existing single-family home',
    buyer_guide__yard_preference: 'A good-sized yard',
    buyer_guide___everyday_places: stop.input,
    move_plan_shortlist: []
  }),
  plan: JSON.stringify({
    welcome: 'Here’s a starting point based on your budget, drive, and the places you like to go.',
    areas: openAreas, work: workplace, places: [stop], tripGuide
  })
};
const lead = {
  id, status: 'DRAFT',
  data: JSON.stringify({
    firstname: 'alex',
    buyer_guide__area_of_interest: 'winston salem',
    buyer_guide__work_address_or_city: 'Kernersville, NC',
    buyer_guide__maximum_commute_minutes: '15',
    buyer_guide___maximum_home_budget: '350000',
    buyer_guide__minimum_bedrooms: '3',
    buyer_guide__home_type: 'Existing single-family home',
    buyer_guide__yard_preference: 'A good-sized yard',
    buyer_guide___everyday_places: stop.input,
    move_plan_shortlist: [
      { address: 'Example property A · Winston-Salem', price: 285000, features: '3 bedrooms · 2 baths · 0.35 acre', notes: 'Synthetic property for design review. Photo pulled from the listing page.', url: listingPage, driveMinutes: 16, photo: pulledPhoto },
      { address: 'Example property B · Winston-Salem', price: 325000, features: '4 bedrooms · 2 baths · 0.50 acre', notes: 'Synthetic property for design review. No listing photo on file.', url: 'https://triadhomesandliving.com/search/', driveMinutes: 18 }
    ]
  }),
  plan: JSON.stringify({
    welcome: 'Hi alex, here’s a starting point for your move to winston salem. I’ve compared your home priorities with the work trip and regular stops you shared.',
    routingNote: 'Preview values are illustrative and should not be used for trip planning.',
    generatedAt: '2026-12-12T20:00:00Z',
    areas, work: workplace, places: [stop], tripGuide
  })
};

createServer(async (request, response) => {
  const url = new URL(request.url, 'http://127.0.0.1:8791');
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { 'content-type': 'application/json' });
    response.end(JSON.stringify({ error: 'This design preview does not submit data.' }));
    return;
  }
  if (url.pathname === '/listing-photo') {
    const img = url.searchParams.get('img') || '';
    if (!isListingImage(img)) {
      response.writeHead(404, { 'content-type': 'text/plain' });
      response.end('Photo not available.');
      return;
    }
    const upstream = await fetch(img);
    const type = upstream.headers.get('content-type') || 'image/jpeg';
    const bytes = Buffer.from(await upstream.arrayBuffer());
    response.writeHead(upstream.ok ? 200 : 404, { 'content-type': type.split(';')[0] });
    response.end(bytes);
    return;
  }
  if (url.pathname === '/app.js' || url.pathname === '/map.js') {
    response.writeHead(200, { 'content-type': 'text/javascript; charset=utf-8' });
    response.end(request.method === 'HEAD' ? undefined : url.pathname === '/app.js' ? clientScript : mapScript);
    return;
  }
  let result;
  if (url.pathname === '/open') result = planPage(openLead);
  else if (url.pathname === '/' || url.pathname === '/plan' || url.pathname === '/move-plan/' + id) result = planPage(lead);
  else if (url.pathname === '/homes' || url.pathname === '/homes/' + id) result = shortlistPage(lead);
  else if (url.pathname === '/intake') result = formPage(url.searchParams.get('city') || '');
  else result = new Response('Preview page not found.', { status: 404 });
  response.writeHead(result.status, Object.fromEntries(result.headers));
  response.end(request.method === 'HEAD' ? undefined : await result.text());
}).listen(8791, '127.0.0.1', () => console.log('Design preview at http://127.0.0.1:8791'));
