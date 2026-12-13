import { createServer } from 'node:http';
import { clientScript, formPage, mapScript, planPage, shortlistPage } from './move-plan-app/views.mjs';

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
    note: 'A reference home on the west side stays near the grocery stop in this preview, with a work drive just past the limit you set.',
    price: 285000, beds: 3, sqft: 1600, acres: 0.35, address: '100 Example Lane, Winston-Salem, NC',
    lat: 36.09, lon: -80.31,
    workRoute: { minutes: 16, miles: 10.7 },
    stops: [{ label: 'Example grocery', minutes: 12, miles: 6.2 }],
    path: { type: 'LineString', coordinates: [[-80.31, 36.09], [-80.22, 36.10], [workplace.lon, workplace.lat]] }
  },
  {
    id: 'edge', label: 'B', group: 'Nearby option', title: 'Closer to Kernersville', city: 'Kernersville',
    note: 'This sample is closer to work than the west side, so the morning drive is shorter.',
    price: 310000, beds: 3, sqft: 1700, acres: 0.4, address: '200 Example Road, Kernersville, NC',
    lat: 36.112, lon: -80.09,
    workRoute: { minutes: 8, miles: 4.1 },
    stops: [{ label: 'Example grocery', minutes: 18, miles: 11 }],
    path: { type: 'LineString', coordinates: [[-80.09, 36.112], [workplace.lon, workplace.lat]] }
  }
];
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
      { address: 'Example property A · Winston-Salem', price: 285000, features: '3 bedrooms · 2 baths · 0.35 acre', notes: 'Synthetic property for design review.', url: 'https://triadhomesandliving.com/search/', driveMinutes: 16 },
      { address: 'Example property B · Winston-Salem', price: 325000, features: '4 bedrooms · 2 baths · 0.50 acre', notes: 'Synthetic property for design review.', url: 'https://www.zillow.com/homedetails/example', driveMinutes: 18 }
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
  if (url.pathname === '/app.js' || url.pathname === '/map.js') {
    response.writeHead(200, { 'content-type': 'text/javascript; charset=utf-8' });
    response.end(request.method === 'HEAD' ? undefined : url.pathname === '/app.js' ? clientScript : mapScript);
    return;
  }
  let result;
  if (url.pathname === '/' || url.pathname === '/plan' || url.pathname === '/move-plan/' + id) result = planPage(lead);
  else if (url.pathname === '/homes' || url.pathname === '/homes/' + id) result = shortlistPage(lead);
  else if (url.pathname === '/intake') result = formPage(url.searchParams.get('city') || '');
  else result = new Response('Preview page not found.', { status: 404 });
  response.writeHead(result.status, Object.fromEntries(result.headers));
  response.end(request.method === 'HEAD' ? undefined : await result.text());
}).listen(8791, '127.0.0.1', () => console.log('Design preview at http://127.0.0.1:8791'));
