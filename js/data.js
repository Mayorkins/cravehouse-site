/* ============================================================
   CRAVEHOUSE — data layer
   Shape mirrors a future Supabase schema (restaurants / menu_items
   / orders / order_items) so swapping fetch() for supabase-js is
   mechanical. Static for the prototype.
   ============================================================ */

export const K = {
  bag: 'crv-bag',
  orders: 'crv-orders',
  club: 'crv-club',
  loc: 'crv-location',
};

export const FREE_DELIVERY_OVER = 15000;
export const DELIVERY_FEE = 1200;
export const LATE_NIGHT = { from: '11PM', to: '3AM' };

export const ADDONS = [
  { id: 'cheese', name: 'Extra Cheese', price: 800, cats: ['burgers', 'chicken', 'wraps', 'sides', 'combos'] },
  { id: 'bacon', name: 'Smoked Bacon', price: 1200, cats: ['burgers', 'wraps', 'combos'] },
  { id: 'sauce', name: 'Extra House Sauce', price: 300, cats: ['burgers', 'chicken', 'wraps', 'sides', 'combos'] },
  { id: 'jalapeno', name: 'Jalapeños', price: 400, cats: ['burgers', 'chicken', 'wraps', 'sides'] },
];

export const SIZES = [
  { id: 'regular', name: 'Regular', delta: 0 },
  { id: 'large', name: 'Large', delta: 1400, note: '+40% size' },
];

export const CATS = [
  { id: 'burgers', label: 'Burgers' },
  { id: 'chicken', label: 'Chicken' },
  { id: 'wraps', label: 'Wraps' },
  { id: 'sides', label: 'Sides' },
  { id: 'drinks', label: 'Drinks' },
  { id: 'desserts', label: 'Desserts' },
  { id: 'combos', label: 'Combos' },
];

/* price in NGN. spice 0–3. flag → corner sticker. */
export const ITEMS = [
  /* ---- BURGERS ---- */
  {
    slug: 'cravehouse-double', name: 'Cravehouse Double', cat: 'burgers',
    price: 6500, cal: 890, spice: 0, flag: 'Best Seller',
    img: 'cravehouse-double', late: false,
    desc: 'Two smashed beef patties, double cheddar, pickles, onions and house sauce on a toasted potato bun.',
    ingredients: ['Beef', 'Cheddar', 'Pickles', 'House Sauce'],
  },
  {
    slug: 'smash-classic', name: 'Smash Classic', cat: 'burgers',
    price: 4800, cal: 640, spice: 0, flag: null,
    img: 'smash-classic', late: false,
    desc: 'The one that started it all. Single smashed patty, melted cheese, crisp lettuce, tomato, crave sauce.',
    ingredients: ['Beef', 'Cheese', 'Lettuce', 'Crave Sauce'],
  },
  {
    slug: 'bbq-bacon', name: 'BBQ Bacon Burger', cat: 'burgers',
    price: 6200, cal: 920, spice: 1, flag: null,
    img: 'bbq-bacon', late: false,
    desc: 'Smoky BBQ glaze, crispy smoked bacon, cheddar and crunchy onions. Big flavor, zero boring.',
    ingredients: ['Beef', 'Bacon', 'BBQ Glaze', 'Cheddar'],
  },
  {
    slug: 'house-special', name: 'The House Special', cat: 'burgers',
    price: 7900, cal: 980, spice: 1, flag: "Chef's Pick",
    img: 'special-burger', late: false,
    desc: 'Cheddar, smoked bacon, caramelized onions and the secret house sauce. This one is different.',
    ingredients: ['Cheddar', 'Smoked Bacon', 'House Sauce', 'Caramelized Onions'],
  },
  {
    slug: 'midnight-burger', name: 'Midnight Burger', cat: 'burgers',
    price: 5500, cal: 780, spice: 2, flag: 'Late Night',
    img: 'midnight-burger', late: true,
    desc: 'Charcoal bun, double cheese, jalapeño kick. Built for the hours when hunger is loudest.',
    ingredients: ['Beef', 'Charcoal Bun', 'Jalapeños', 'Cheese'],
  },
  /* ---- CHICKEN ---- */
  {
    slug: 'spicy-crispy', name: 'Spicy Crispy Chicken', cat: 'chicken',
    price: 5800, cal: 720, spice: 3, flag: 'Hot 🔥',
    img: 'spicy-crispy', late: false,
    desc: '24-hour brined, double-dredged, tossed in our crave heat glaze. Handle with respect.',
    ingredients: ['Chicken', 'Heat Glaze', 'Slaw'],
  },
  {
    slug: 'chicken-2pc', name: 'Crispy Chicken 2PC', cat: 'chicken',
    price: 4200, cal: 610, spice: 1, flag: null,
    img: 'chicken-2pc', late: false,
    desc: 'Golden, crackly, juicy. Two pieces of our pressure-fried classic with house dip.',
    ingredients: ['Chicken', 'House Dip'],
  },
  {
    slug: 'chicken-tenders', name: 'Chicken Tenders 5PC', cat: 'chicken',
    price: 4600, cal: 540, spice: 0, flag: null,
    img: 'chicken-tenders', late: false,
    desc: 'Hand-breaded strips, zero shortcuts. Pick two sauces — we won’t judge your choices.',
    ingredients: ['Chicken', 'Two Dips'],
  },
  {
    slug: 'chicken-box', name: 'The Chicken Box', cat: 'chicken',
    price: 7400, cal: 1150, spice: 2, flag: 'Sharing',
    img: 'chicken-box', late: true,
    desc: 'Tenders, wings, crispy bites, fries and three dips. Built for two — or one very brave person.',
    ingredients: ['Tenders', 'Wings', 'Fries', '3 Dips'],
  },
  /* ---- WRAPS ---- */
  {
    slug: 'wrap-chicken', name: 'Crispy Chicken Wrap', cat: 'wraps',
    price: 3900, cal: 520, spice: 1, flag: null,
    img: 'wrap-chicken', late: false,
    desc: 'Crispy chicken, shredded lettuce, cheese and crave sauce in a warm toasted tortilla.',
    ingredients: ['Chicken', 'Tortilla', 'Crave Sauce'],
  },
  {
    slug: 'wrap-veggie', name: 'Garden Crave Wrap', cat: 'wraps',
    price: 3400, cal: 410, spice: 0, flag: 'Veggie',
    img: 'wrap-veggie', late: false,
    desc: 'Grilled halloumi, crunchy veg, herb yogurt. Proof that green things can still crave.',
    ingredients: ['Halloumi', 'Crunchy Veg', 'Herb Yogurt'],
  },
  /* ---- SIDES ---- */
  {
    slug: 'fries', name: 'Classic Fries', cat: 'sides',
    price: 1800, cal: 380, spice: 0, flag: null,
    img: 'fries', late: false,
    desc: 'Twice-cooked, sea-salted, dangerously scoopable. The supporting actor that steals the film.',
    ingredients: ['Potato', 'Sea Salt'],
  },
  {
    slug: 'fries-loaded', name: 'Loaded Fries', cat: 'sides',
    price: 3200, cal: 640, spice: 1, flag: 'Most Loved',
    img: 'fries-loaded', late: true,
    desc: 'Fries buried under cheese sauce, bacon bits, jalapeños and scallions. A meal wearing a side’s uniform.',
    ingredients: ['Fries', 'Cheese Sauce', 'Bacon', 'Jalapeños'],
  },
  {
    slug: 'onion-rings', name: 'Onion Rings', cat: 'sides',
    price: 2200, cal: 420, spice: 0, flag: null,
    img: 'onion-rings', late: false,
    desc: 'Thick-cut, beer-battered, shatteringly crisp. Served with smoky house dip.',
    ingredients: ['Onion', 'Beer Batter', 'House Dip'],
  },
  /* ---- DRINKS ---- */
  {
    slug: 'oreo-shake', name: 'Oreo Shake', cat: 'drinks',
    price: 3000, cal: 560, spice: 0, flag: 'Fan Fav',
    img: 'oreo-shake', late: true,
    desc: 'Thick-spun vanilla shake loaded with crushed Oreo. Straw stands up on its own.',
    ingredients: ['Vanilla', 'Oreo', 'Cream'],
  },
  {
    slug: 'shake-strawberry', name: 'Strawberry Shake', cat: 'drinks',
    price: 2800, cal: 490, spice: 0, flag: null,
    img: 'shake-strawberry', late: false,
    desc: 'Real strawberries, thick ice cream, no syrup shortcuts. Pink and proud.',
    ingredients: ['Strawberry', 'Ice Cream'],
  },
  {
    slug: 'cola-float', name: 'Cola Float', cat: 'drinks',
    price: 2200, cal: 380, spice: 0, flag: null,
    img: 'cola-float', late: false,
    desc: 'Ice-cold cola over a scoop of vanilla. Fizz, foam, nostalgia — in that order.',
    ingredients: ['Cola', 'Vanilla Scoop'],
  },
  /* ---- DESSERTS ---- */
  {
    slug: 'brownie', name: 'Fudge Brownie', cat: 'desserts',
    price: 2500, cal: 460, spice: 0, flag: null,
    img: 'brownie', late: false,
    desc: 'Warm, gooey-centered fudge brownie. Add a scoop if you know what’s good for you.',
    ingredients: ['Chocolate', 'Fudge'],
  },
  {
    slug: 'sundae', name: 'Sundae Stack', cat: 'desserts',
    price: 2700, cal: 430, spice: 0, flag: null,
    img: 'sundae', late: false,
    desc: 'Vanilla soft serve, hot fudge, caramelized crunch. The happiest possible ending.',
    ingredients: ['Soft Serve', 'Hot Fudge', 'Crunch'],
  },
];

/* ---- COMBOS (also surfaced as a menu category) ---- */
export const COMBOS = [
  {
    slug: 'combo-big', name: 'The Big Crave',
    price: 9500, was: 11500, save: 2000,
    img: 'combo-big', feat: true, cal: 1890,
    desc: 'The full attack. For serious hunger only.',
    includes: ['Cravehouse Double', 'Loaded Fries', 'Oreo Shake', 'House Dip'],
  },
  {
    slug: 'combo-chicken', name: 'Chicken Crush',
    price: 8500, was: 10300, save: 1800,
    img: 'combo-chicken', feat: false, cal: 1640,
    desc: 'Crispy on crispy on crispy.',
    includes: ['Spicy Crispy Chicken', 'Classic Fries', '3 Chicken Tenders', 'Cola Float'],
  },
  {
    slug: 'combo-family', name: 'Family Feast',
    price: 18000, was: 22500, save: 4500,
    img: 'combo-family', feat: false, cal: 3680,
    desc: 'Feeds 3–4 humans or one legend.',
    includes: ['2 Smash Classics', 'Crispy Chicken 2PC ×2', '2 Loaded Fries', '2 Oreo Shakes', '4 Dips'],
  },
];

/* builder config — pick one from each step */
export const BUILDER = [
  { id: 'main', label: 'Pick Your Main', step: 'Step 1', of: 4, from: ['cravehouse-double', 'smash-classic', 'bbq-bacon', 'spicy-crispy', 'chicken-2pc', 'wrap-chicken'] },
  { id: 'side', label: 'Pick Your Side', step: 'Step 2', of: 4, from: ['fries', 'fries-loaded', 'onion-rings'] },
  { id: 'drink', label: 'Pick Your Drink', step: 'Step 3', of: 4, from: ['oreo-shake', 'shake-strawberry', 'cola-float'] },
  { id: 'extra', label: 'Pick an Extra', step: 'Step 4', of: 4, from: ['brownie', 'sundae', 'chicken-tenders'], optional: true },
];
export const BUILDER_DISCOUNT = 0.92; /* 8% off the sum */

/* ---- crave list marquee order (home carousel) ---- */
export const CRAVE_LIST = ['cravehouse-double', 'spicy-crispy', 'fries-loaded', 'bbq-bacon', 'wrap-chicken', 'oreo-shake'];

/* ---- late night menu ---- */
export const LATE_ITEMS = ['midnight-burger', 'fries-loaded', 'chicken-box', 'oreo-shake'];

/* ---- locations (restaurants table shape) ---- */
export const LOCATIONS = [
  {
    id: 'ikeja', name: 'Cravehouse Ikeja', addr: '14 Oba Akran Avenue, Ikeja, Lagos',
    hours: '10AM – 11PM', open: true, modes: ['Dine-In', 'Takeaway', 'Delivery'],
    pin: { x: 34, y: 30 },
  },
  {
    id: 'lekki', name: 'Cravehouse Lekki', addr: 'Plot 8 Admiralty Way, Lekki Phase 1, Lagos',
    hours: '10AM – 11PM', open: true, modes: ['Dine-In', 'Takeaway', 'Delivery'],
    pin: { x: 72, y: 58 },
  },
  {
    id: 'yaba', name: 'Cravehouse Yaba', addr: '362 Herbert Macaulay Way, Yaba, Lagos',
    hours: '10AM – 11PM', open: true, modes: ['Takeaway', 'Delivery'],
    pin: { x: 48, y: 52 },
  },
  {
    id: 'surulere', name: 'Cravehouse Surulere', addr: '89 Adeniran Ogunsanya St, Surulere, Lagos',
    hours: '10AM – 3AM', open: true, late: true, modes: ['Takeaway', 'Delivery'],
    pin: { x: 26, y: 68 },
  },
];

/* ---- reviews ---- */
export const REVIEWS = [
  { q: 'Best burger I’ve had in ages. That double is not playing.', n: 'Tomiwa A.', w: 'Ordered 12 times', s: 5 },
  { q: 'The loaded fries should be illegal. Delivery was still hot.', n: 'Chidera O.', w: 'Ordered 7 times', s: 5 },
  { q: 'Finally a place that understands late-night hunger properly.', n: 'Kunle B.', w: 'Night regular', s: 5 },
  { q: 'Ordered at 1:58am. Food landed 2:21am. Warm. Unreal.', n: 'Amara E.', w: 'Ordered 9 times', s: 5 },
  { q: 'The house sauce deserves its own fan club. I am the president.', n: 'Seyi A.', w: 'Ordered 15 times', s: 5 },
  { q: 'My group chat is now just Cravehouse cravings and plans.', n: 'Fadeke M.', w: 'Combo loyalist', s: 5 },
];
export const RATING = { score: 4.9, count: '12,400+' };

/* ---- FAQs ---- */
export const FAQS = [
  { q: 'How fast is delivery, really?', a: 'Within our delivery zones the average drop is 25–35 minutes from kitchen to door. You watch every step live on your tracking screen — received, prepping, out for delivery, delivered.' },
  { q: 'Where do you deliver?', a: 'Currently Ikeja, Lekki, Yaba, Surulere and everywhere in between on the Lagos mainland–island corridor. Enter your address on the order page and we’ll tell you instantly if you’re in the zone.' },
  { q: 'Can I pay cash on delivery?', a: 'Yes — card, Apple Pay, Google Pay, bank transfer or good old cash on delivery. Whatever makes the craving easiest.' },
  { q: 'What is the late night menu?', a: 'From 11PM to 3AM the kitchen flips to a tighter, louder menu: Midnight Burger, Loaded Fries, the Chicken Box and thick shakes. Surulere runs late all week.' },
  { q: 'Do you have anything for vegetarians?', a: 'The Garden Crave Wrap leads the way, plus fries, onion rings, both shakes, the brownie and the sundae. All fryers are chicken-only or veg-only, never mixed.' },
  { q: 'How does the Crave Club work?', a: 'Every ₦1,000 earns 10 points. 500 points = a free Classic Fries; 1,200 = a free Smash Classic. Just order with the same account and the points pile up on their own.' },
];

/* ---- social wall ---- */
export const SOCIALS = [
  { img: 'social-1', h: '@cravehouse', alt: 'Guest biting into a cheeseburger' },
  { img: 'social-2', h: '@tomiwa.eats', alt: 'Loaded fries close up' },
  { img: 'social-3', h: '@lagosfoodie', alt: 'Shake with fries on a table' },
  { img: 'social-4', h: '@cravehouse', alt: 'Friends sharing a chicken box' },
  { img: 'fries-loaded', h: '@amaraeats', alt: 'Loaded fries' },
  { img: 'oreo-shake', h: '@seyi.drinks', alt: 'Oreo shake' },
  { img: 'spicy-crispy', h: '@heatcheck.ng', alt: 'Spicy crispy chicken' },
  { img: 'midnight-burger', h: '@nightshiftkb', alt: 'Midnight burger at night' },
];

/* ---- helpers ---- */
export const ITEM = (slug) => ITEMS.find((i) => i.slug === slug) || COMBOS.find((c) => c.slug === slug);
export const isCombo = (slug) => COMBOS.some((c) => c.slug === slug);
export const byCat = (cat) => (cat === 'combos'
  ? COMBOS.map((c) => ({ ...c, cat: 'combos', spice: 0, flag: c.feat ? 'Best Value' : null, ingredients: c.includes, desc: c.includes.join(' · ') }))
  : ITEMS.filter((i) => i.cat === cat));

export function ngn(n) {
  return '₦' + Math.round(n).toLocaleString('en-NG');
}

export function spice(n) {
  return n > 0 ? '<span class="spice" title="Spice level ' + n + ' of 3">' + '🌶'.repeat(n) + '</span>' : '';
}

/* Supabase-shaped order object (orders / order_items tables) */
export function makeOrder(payload) {
  const id = 'CRV-' + String(Math.floor(2000 + Math.random() * 7999));
  return {
    id,
    status: 'PENDING', // PENDING → PREPARING → OUT_FOR_DELIVERY → DELIVERED
    created_at: new Date().toISOString(),
    eta_min: 25,
    eta_max: 35,
    ...payload, // customer, address, mode, payment, items, subtotal, delivery_fee, total
  };
}
