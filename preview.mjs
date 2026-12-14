import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { clientScript, formPage, mapScript, planPage, shortlistPage } from './move-plan-app/views.mjs';
import { isListingImage } from './move-plan-app/core.mjs';

const routes = JSON.parse(readFileSync(new URL('./preview-routes.json', import.meta.url), 'utf8'));
const id = 'a'.repeat(64);
const workplace = { lat: 36.1199, lon: -80.0737, label: 'Kernersville, NC', input: 'Kernersville, NC' };
const search = { lat: 36.0998, lon: -80.2441, label: 'Winston-Salem, NC' };
const carter = { lat: 36.12138, lon: -80.30832 };
const alpine = { lat: 36.10084, lon: -80.33862 };
const branch = (key, lat, lon, label) => ({ lat, lon, label, miles: routes[key].miles, minutes: routes[key].minutes, path: routes[key].path });
const tripGuide = {
  origin: workplace,
  originKind: 'work',
  search,
  searchKind: 'city',
  commute: routes.commute,
  destinations: [
    {
      kind: 'place', name: 'Starbucks', input: 'Starbuscks', lat: 36.11645, lon: -80.31268,
      label: 'Starbucks, 3331 Robinhood Road, Winston-Salem',
      miles: routes.sb_robinhood.miles, minutes: routes.sb_robinhood.minutes,
      branches: [
        branch('sb_robinhood', 36.11645, -80.31268, 'Starbucks, Robinhood Road, Winston-Salem'),
        branch('sb_cloverdale', 36.09052, -80.27482, 'Starbucks, Cloverdale Avenue, Winston-Salem'),
        branch('sb_kernersville', 36.1083, -80.09784, 'Starbucks, South Main Street, Kernersville')
      ]
    },
    {
      kind: 'place', name: 'Home Depot', input: 'home depot', lat: 36.06778, lon: -80.31561,
      label: 'The Home Depot, Hanes Mall Boulevard, Winston-Salem',
      miles: routes.hd_hanes.miles, minutes: routes.hd_hanes.minutes,
      branches: [
        branch('hd_hanes', 36.06778, -80.31561, 'The Home Depot, Hanes Mall Boulevard, Winston-Salem'),
        branch('hd_university', 36.1779, -80.27263, 'The Home Depot, University Parkway, Winston-Salem')
      ]
    },
    {
      kind: 'place', name: 'Harris Teeter', input: 'Harristeeter', lat: 36.11799, lon: -80.31071,
      label: 'Harris Teeter, Whitaker Road, Winston-Salem',
      miles: routes.ht_whitaker.miles, minutes: routes.ht_whitaker.minutes,
      branches: [
        branch('ht_whitaker', 36.11799, -80.31071, 'Harris Teeter, Whitaker Road, Winston-Salem'),
        branch('ht_ardmore', 36.09019, -80.28581, 'Harris Teeter, Lower Mall Drive, Winston-Salem'),
        branch('ht_kernersville', 36.10719, -80.09471, 'Harris Teeter, South Main Street, Kernersville')
      ]
    }
  ]
};
const areas = [
  {
    id: 'carter', label: 'A', group: 'Your preferred city', title: 'Carter Circle reference', city: 'Winston-Salem',
    reason: 'About 26 minutes to work, inside a 30-minute target. $347,500 reference home, under a $350,000 budget.',
    note: 'One reference home on file. Its price is this house, not a price for the whole area.',
    price: 347500, beds: 3, sqft: 0, acres: 1.22, address: '220 Carter Circle, Winston-Salem, NC 27106',
    lat: carter.lat, lon: carter.lon,
    workRoute: { minutes: routes.carter_work.minutes, miles: routes.carter_work.miles },
    stops: [
      { label: 'Starbucks', minutes: routes.sb_robinhood.minutes },
      { label: 'Harris Teeter', minutes: routes.ht_whitaker.minutes },
      { label: 'Home Depot', minutes: routes.hd_hanes.minutes }
    ],
    path: routes.carter_work.path
  }
];
const lead = {
  id, status: 'SENT',
  data: JSON.stringify({
    firstname: 'jimmy',
    buyer_guide__area_of_interest: 'winston salem',
    buyer_guide__work_address_or_city: 'Kernersville, NC',
    buyer_guide__maximum_commute_minutes: '30',
    buyer_guide___maximum_home_budget: '350000',
    buyer_guide__minimum_bedrooms: '3',
    buyer_guide__home_type: 'Existing single-family home',
    buyer_guide__yard_preference: 'A good-sized yard',
    buyer_guide___everyday_places: 'Starbuscks\nhome depot\nHarristeeter',
    move_plan_shortlist: [
      {
        address: '220 Carter Circle, Winston-Salem, NC 27106',
        price: 347500,
        features: '3 bedrooms · 2 baths · 1.22 acres',
        notes: 'A larger lot. Drive time below is from this address to Kernersville.',
        url: 'https://triadhomesandliving.com/search/',
        driveMinutes: routes.carter_work.minutes,
        lat: carter.lat, lon: carter.lon,
        photo: 'https://d36xftgacqn2p.cloudfront.net/listingphotos104/1239843-1.jpg'
      },
      {
        address: '670 Alpine Road, Winston-Salem, NC 27104',
        price: 359900,
        features: '3 bedrooms · 2 baths · 0.45 acre',
        notes: 'Closer to the top of the price range for this budget.',
        url: 'https://triadhomesandliving.com/search/',
        driveMinutes: 30,
        lat: alpine.lat, lon: alpine.lon,
        photo: 'https://d36xftgacqn2p.cloudfront.net/listingphotos104/1235382-1.jpg'
      }
    ]
  }),
  plan: JSON.stringify({
    welcome: 'Here’s a starting point for your move to Winston-Salem. The homes below sit in the price range for your budget, with drive times from the addresses to Kernersville.',
    routingNote: 'Driving estimates use OpenStreetMap road data and exclude live traffic.',
    generatedAt: '2026-12-14T16:00:00Z',
    areas, work: workplace, homePins: [
      { ...carter, address: '220 Carter Circle, Winston-Salem, NC 27106', label: '220 Carter Circle' },
      { ...alpine, address: '670 Alpine Road, Winston-Salem, NC 27104', label: '670 Alpine Road' }
    ],
    places: tripGuide.destinations,
    tripGuide
  })
};

const server = createServer(async (request, response) => {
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
  if (url.pathname === '/' || url.pathname === '/plan' || url.pathname === '/move-plan/' + id) result = planPage(lead);
  else if (url.pathname === '/homes' || url.pathname === '/homes/' + id) result = shortlistPage(lead);
  else if (url.pathname === '/intake') result = formPage(url.searchParams.get('city') || '');
  else result = new Response('Preview page not found.', { status: 404 });
  response.writeHead(result.status, Object.fromEntries(result.headers));
  response.end(request.method === 'HEAD' ? undefined : await result.text());
});
const port = Number(process.env.PORT) || 8791;
server.listen(port, '127.0.0.1', () => console.log('Design preview at http://127.0.0.1:' + port + '/plan'));
