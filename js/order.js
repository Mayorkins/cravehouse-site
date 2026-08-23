/* ============================================================
   CRAVEHOUSE — ordering flow (4 steps) + live tracking sim
   statuses mirror a Supabase orders table:
   PENDING → PREPARING → OUT_FOR_DELIVERY → DELIVERED
   ============================================================ */
import {
  mountShell, initFx, bag, bagTotals, lineMeta, unitOf, ngn, img, toast, openItemModal,
} from './shell.js';
import { K, LOCATIONS, DELIVERY_FEE, makeOrder } from './data.js';
import { buildTabs } from './menu.js';

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

mountShell('order');
buildTabs($('#menu-root'));
initFx();

/* ---------- progress rail ---------- */
const STEPS = ['Mode', 'Food', 'Details', 'Review'];
const oprog = $('#oprog');
function drawProg(cur, done = cur - 1) {
  oprog.innerHTML = STEPS.map((s, i) => {
    const n = i + 1;
    const cls = n === cur ? 'act' : n < cur ? 'done' : '';
    return `${i ? '<span class="ln"></span>' : ''}<span class="st ${cls}"><i>${n < cur ? '✓' : n}</i>${s}</span>`;
  }).join('');
}

/* ---------- order session state ---------- */
const S = {
  mode: null,
  addr: '',
  branch: LOCATIONS[0].id,
  name: '', phone: '', email: '',
  pay: 'card',
};

const locrow = $('#locrow'), addrIn = $('#addr');

/* mode cards */
$$('.typecard').forEach((c) => c.addEventListener('click', () => {
  S.mode = c.getAttribute('data-mode');
  $$('.typecard').forEach((x) => x.classList.toggle('act', x === c));
  const del = S.mode === 'delivery';
  addrIn.closest('.field').style.display = del ? '' : 'none';
  $('#geoloc').style.display = del ? '' : 'none';
  $('#pickuploc').style.display = del ? 'none' : '';
  $('#faddrw').style.display = del ? '' : 'none';
}));

/* pickup branches */
$('#pbranch').innerHTML = LOCATIONS.map((l) => `<option value="${l.id}">${esc(l.name)} — ${esc(l.hours)}</option>`).join('');
$('#pbranch').addEventListener('change', (e) => { S.branch = e.target.value; });

/* geolocate (playful sim — lands you near Ikeja) */
$('#geoloc').addEventListener('click', () => {
  const b = $('#geoloc');
  b.textContent = '📡 Finding you…';
  setTimeout(() => {
    addrIn.value = 'Somewhere delicious, Ikeja, Lagos';
    b.textContent = '📍 Got you ✓';
    toast('Location found', 'Fine-tuned for maximal freshness');
    setTimeout(() => { b.textContent = '📍 Use my location'; }, 2200);
  }, 1100);
});

/* payment */
$('#payopts').addEventListener('click', (e) => {
  const b = e.target.closest('[data-pay]'); if (!b) return;
  S.pay = b.getAttribute('data-pay');
  $$('.payopt').forEach((x) => x.classList.toggle('act', x === b));
  $('#cardfields').style.display = S.pay === 'card' ? '' : 'none';
});

/* ---------- validation ---------- */
function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); }
function mark(input, ok) { input?.closest('.field')?.classList.toggle('bad', !ok); return ok; }
function validate(step) {
  if (step === 1) {
    if (!S.mode) { toast('Pick one first', 'Delivery or pickup?'); return false; }
    if (S.mode === 'delivery') return mark(addrIn, addrIn.value.trim().length > 5);
    return true;
  }
  if (step === 2) {
    const { count } = bagTotals();
    if (!count) { toast('Your bag is empty', 'Add something delicious first 🍔'); return false; }
    return true;
  }
  if (step === 3) {
    const okN = mark($('#fname'), $('#fname').value.trim().length > 1);
    const okP = mark($('#fphone'), $('#fphone').value.replace(/\D/g, '').length >= 10);
    const okE = mark($('#femail'), validEmail($('#femail').value));
    let okA = true;
    if (S.mode === 'delivery') okA = mark($('#faddr'), $('#faddr').value.trim().length > 5);
    if (okN && okP && okE && okA) {
      S.name = $('#fname').value.trim(); S.phone = $('#fphone').value.trim(); S.email = $('#femail').value.trim();
      S.addr = S.mode === 'delivery' ? ($('#faddr').value.trim() || addrIn.value.trim()) : '';
    }
    return okN && okP && okE && okA;
  }
  return true;
}

/* ---------- step machine ---------- */
let cur = 1;
function showStep(n) {
  cur = n;
  drawProg(n);
  $$('.ostep').forEach((s) => s.classList.toggle('on', +s.getAttribute('data-step') === n));
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (n === 3 && S.mode === 'delivery') {
    $('#faddr').value = $('#faddr').value || addrIn.value;
  }
  if (n === 4) drawReview();
}
document.addEventListener('click', (e) => {
  const nx = e.target.closest('[data-next]');
  const bk = e.target.closest('[data-back]');
  if (nx && validate(cur)) showStep(cur + 1);
  if (bk) showStep(cur - 1);
});
drawProg(1);

/* ---------- review ---------- */
function fees() {
  const { sub } = bagTotals();
  const fee = S.mode === 'pickup' ? 0 : (sub >= 15000 ? 0 : DELIVERY_FEE);
  return { sub, fee, total: sub + fee };
}
function drawReview() {
  const items = bag.read();
  $('#review-items').innerHTML = items.map((l) => {
    const m = lineMeta(l); if (!m) return '';
    return `<div class="rl" style="padding:.5rem 0;border-bottom:2px dashed rgba(17,17,17,.14)">
      <span><span class="q">${l.qty}×</span><b>${esc(m.name)}</b><br><small style="opacity:.55">${esc(m.opts)}</small></span>
      <span style="font-weight:800">${ngn(unitOf(l) * l.qty)}</span></div>`;
  }).join('');
  const branch = LOCATIONS.find((l) => l.id === S.branch);
  const payL = { card: 'Card', apple: 'Apple Pay', google: 'Google Pay', cash: 'Cash on delivery' }[S.pay];
  $('#review-meta').innerHTML = `
    <div><b>Name:</b> ${esc(S.name)} · <b>Phone:</b> ${esc(S.phone)}</div>
    <div><b>Email:</b> ${esc(S.email)}</div>
    <div><b>Mode:</b> ${S.mode === 'delivery' ? `Delivery — ${esc(S.addr)}` : `Pickup — ${esc(branch?.name || '')}`}</div>
    <div><b>Payment:</b> ${payL}</div>`;
  const { sub, fee, total } = fees();
  const { count } = bagTotals();
  $('#sum-count').textContent = count;
  $('#sum-sub').textContent = ngn(sub);
  $('#sum-fee').innerHTML = fee ? ngn(fee) : '<span class="free">Free</span>';
  $('#sum-total').textContent = ngn(total);

  /* restore a previously saved address into step 1 if empty */
  if (S.mode === 'delivery' && !addrIn.value) addrIn.value = S.addr || '';
}

/* ---------- place order + tracking sim ---------- */
let trkTimer = [];
$('#place').addEventListener('click', () => {
  const { sub, fee, total } = fees();
  const order = makeOrder({
    customer: { name: S.name, phone: S.phone, email: S.email },
    address: S.mode === 'delivery' ? S.addr : null,
    branch: S.mode === 'pickup' ? S.branch : null,
    mode: S.mode,
    payment: S.pay,
    items: bag.read().map((l) => {
      const m = lineMeta(l);
      return { name: m?.name || l.slug, opts: m?.opts || '', qty: l.qty, unit_price: unitOf(l) };
    }),
    subtotal: sub, delivery_fee: fee, total,
  });
  /* persist (Supabase orders table swap-in point) */
  const orders = JSON.parse(localStorage.getItem(K.orders) || '[]');
  orders.unshift(order);
  localStorage.setItem(K.orders, JSON.stringify(orders));
  /* club points: 10 per ₦1000 */
  try {
    const club = JSON.parse(localStorage.getItem(K.club) || '{"points":0,"spent":0}');
    club.points += Math.floor(total / 1000) * 10;
    club.spent += total;
    localStorage.setItem(K.club, JSON.stringify(club));
  } catch { /* noop */ }
  bag.clear();

  /* switch views */
  $('#flow').style.display = 'none';
  $('#done').style.display = '';
  $('#ordno').textContent = '#' + order.id;
  const when = new Date(Date.now() + 30 * 60000);
  $('#conf-meta').innerHTML = S.mode === 'delivery'
    ? `Estimated delivery in <b>25–35 min</b> (by ${when.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}). Watch it move below — this page updates live.`
    : `Ready for pickup in about <b>15 min</b> at ${esc(LOCATIONS.find((l) => l.id === S.branch)?.name || '')}. We'll ping ${esc(S.phone)} when it's hot.`;
  try { history.replaceState(null, '', '#track'); } catch { /* noop */ }
  runTracking(order);
  window.scrollTo({ top: 0, behavior: 'smooth' });
  toast('Order placed 🔥', '#' + order.id);
});

const TRK = [
  { at: 0, ts: 1, label: 'Order received', eta: '25–35 min' },
  { at: 6, ts: 2, label: 'Preparing your food 👨‍🍳', eta: 'Fast' },
  { at: 16, ts: 3, label: 'Rider is on the way 🛵', eta: 'Close' },
  { at: 26, ts: 4, label: 'Delivered — enjoy! 🎉', eta: 'Now' },
];
function paintTrk(order, prog) {
  const sts = $('#trksteps').children;
  let stage = 1;
  TRK.forEach((t) => { if (prog >= t.at) stage = t.ts; });
  [...sts].forEach((el) => {
    const n = +el.getAttribute('data-ts');
    el.classList.toggle('done', n < stage);
    el.classList.toggle('now', n === stage);
    if (n === stage && n === 4) el.classList.add('done');
  });
  const t = TRK.filter((x) => prog >= x.at).pop() || TRK[0];
  $('#trk-status').textContent = t.label;
  $('#eta').textContent = t.eta;
  /* rider dot */
  const bike = $('.rider .bike');
  if (bike) bike.style.animationDuration = stage >= 4 ? '0s' : '';
  /* persist live progress so a refresh resumes the show */
  order.status = ['PENDING', 'PENDING', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED'][stage];
  order.prog = prog;
  const orders = JSON.parse(localStorage.getItem(K.orders) || '[]');
  const i = orders.findIndex((o) => o.id === order.id);
  if (i > -1) { orders[i] = order; localStorage.setItem(K.orders, JSON.stringify(orders)); }
  if (stage === 4) toast('Delivered 🎉', 'Come hungry. Leave happy.');
}
function runTracking(order) {
  trkTimer.forEach(clearInterval); trkTimer = [];
  const t0 = Date.now() - (order.t0 || 0);
  const SPEED = 2600; // 1s real ≈ 43min sim — full journey in ~30s
  let prog = order.prog || 0;
  paintTrk(order, prog);
  const iv = setInterval(() => {
    prog += (100 / SPEED) * 10;
    if (prog >= 100) { prog = 100; clearInterval(iv); }
    paintTrk(order, prog);
  }, 100);
  trkTimer.push(iv);
}

/* ---------- #track deep link: resume latest order ---------- */
if (location.hash === '#track') {
  const orders = JSON.parse(localStorage.getItem(K.orders) || '[]');
  const last = orders.find((o) => o.status !== 'DELIVERED') || orders[0];
  if (last) {
    $('#flow').style.display = 'none';
    $('#done').style.display = '';
    $('#ordno').textContent = '#' + last.id;
    $('#conf-meta').innerHTML = 'Tracking your latest order — live updates below.';
    runTracking(last);
  }
}

/* ---------- card input niceties ---------- */
$('#ccnum')?.addEventListener('input', (e) => {
  e.target.value = e.target.value.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
});
$('#ccexp')?.addEventListener('input', (e) => {
  let v = e.target.value.replace(/\D/g, '').slice(0, 4);
  if (v.length > 2) v = v.slice(0, 2) + '/' + v.slice(2);
  e.target.value = v;
});
$('#cccvv')?.addEventListener('input', (e) => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4); });

/* empty-bag helper on step 2 */
if (!bagTotals().count) toast('Heads up', 'Your bag is empty — step 2 is where the fun happens');
