import { createServer } from 'node:http';
import { clientScript, formPage, mapScript, planPage, shortlistPage } from './move-plan-app/views.mjs';

const id = 'a'.repeat(64);
const workplace = { lat: 36.1199, lon: -80.0737, label: 'Kernersville, NC', input: 'Kernersville, NC' };
const search = { lat: 36.0998, lon: -80.2441, label: 'Winston-Salem, NC' };
const stop = { lat: 36.102, lon: -80.224, input: 'Example grocery', label: 'Illustrative everyday stop' };
const tripGuide = {
  origin: workplace, originKind: 'work', search, searchKind: 'city',
  commute: {
    miles: 11.2, minutes: 17,
    path: { type: 'LineString', coordinates: [
      [search.lon, search.lat], [-80.225, 36.103], [-80.194, 36.102],
      [-80.156, 36.107], [-80.104, 36.115], [workplace.lon, workplace.lat]
    ] }
  },
  destinations: [
    { ...stop, kind: 'place', name: stop.input, miles: 9.4, minutes: 14 },
    { lat: 35.8832, lon: -80.0818, kind: 'city', name: 'Thomasville', label: 'Thomasville, NC', miles: 19.2, minutes: 31 },
    { lat: 35.9557, lon: -80.0053, kind: 'city', name: 'High Point', label: 'High Point, NC', miles: 16.5, minutes: 25 }
  ]
};
const lead = {
  id, status: 'DRAFT',
  data: JSON.stringify({
    firstname: 'Alex',
    buyer_guide__area_of_interest: 'Winston-Salem, NC',
    buyer_guide__work_address_or_city: 'Kernersville, NC',
    buyer_guide__maximum_commute_minutes: '25',
    buyer_guide___maximum_home_budget: '350000',
    buyer_guide__minimum_bedrooms: '3',
    buyer_guide___everyday_places: stop.input,
    move_plan_shortlist: [
      { address: 'Example property A · Winston-Salem', price: 285000, features: '3 bedrooms · 2 baths · 0.35 acre', notes: 'Synthetic property for design review.', url: 'https://example.com/' },
      { address: 'Example property B · Winston-Salem', price: 325000, features: '4 bedrooms · 2 baths · 0.50 acre', notes: 'Synthetic property for design review.', url: 'https://example.org/' }
    ]
  }),
  plan: JSON.stringify({
    welcome: 'Design preview with fictional buyer data, sample routes, and illustrative travel estimates.',
    routingNote: 'Preview values are illustrative and should not be used for trip planning.',
    generatedAt: '2026-12-12T20:00:00Z',
    areas: [], work: workplace, places: [stop], tripGuide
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
