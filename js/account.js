/* ============================================================
   CRAVEHOUSE — account dashboard
   orders / crave club / addresses / profile (all localStorage,
   keys prefixed crv- — Supabase Auth swap-in ready)
   ============================================================ */
import { mountShell, initFx, ngn, toast } from './shell.js';
import { K, LOCATIONS } from './data.js';

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

mountShell('account');
initFx();

/* ---------- panes ---------- */
$$('.acctnav button').forEach((b) => b.addEventListener('click', () => {
  $$('.acctnav button').forEach((x) => x.classList.toggle('act', x === b));
  $$('.acctpane').forEach((p) => p.classList.toggle('on', p.getAttribute('data-pane') === b.getAttribute('data-pane')));
}));

/* ---------- orders ---------- */
const ST_LABEL = {
  PENDING: ['prep', '⏳ Pending'],
  PREPARING: ['prep', '👨‍🍳 Preparing'],
  OUT_FOR_DELIVERY: ['way', '🛵 On the way'],
  DELIVERED: ['done', '✓ Delivered'],
};
function drawOrders() {
  const orders = JSON.parse(localStorage.getItem(K.orders) || '[]');
  const box = $('#orders-list');
  if (!orders.length) {
    box.innerHTML = `<div style="text-align:center;padding:2rem 1rem">
      <div style="font-size:2.4rem;margin-bottom:.6rem">🍔</div>
      <b>No orders yet — tragic, but fixable.</b>
      <p style="opacity:.6;font-size:.88rem;margin:.4rem 0 1.2rem">Your history will live here once you've craved properly.</p>
      <a class="btn" href="order.html">Place your first order</a></div>`;
    return;
  }
  box.innerHTML = orders.map((o) => {
    const [cls, lbl] = ST_LABEL[o.status] || ST_LABEL.PENDING;
    const when = new Date(o.created_at);
    const names = (o.items || []).slice(0, 3).map((i) => i.name).join(', ') + (o.items?.length > 3 ? ` +${o.items.length - 3} more` : '');
    return `<a class="orderrow" href="order.html#track">
      <span><span class="no">#${esc(o.id)}</span><div class="det">${when.toLocaleDateString([], { month: 'short', day: 'numeric' })} · ${esc(names || '—')}</div></span>
      <span class="pillst ${cls}">${lbl}</span>
      <span style="font-weight:900">${ngn(o.total || 0)}</span>
      <span class="act2">Track →</span>
    </a>`;
  }).join('');
}
drawOrders();

/* ---------- club ---------- */
function drawClub() {
  let club = { points: 0, spent: 0 };
  try { club = JSON.parse(localStorage.getItem(K.club)) || club; } catch { /* noop */ }
  $('#club-points').textContent = club.points.toLocaleString();
  const pct = Math.min(100, (club.points / 1200) * 100);
  requestAnimationFrame(() => { $('#club-bar').style.width = pct + '%'; });
  $('#club-note').textContent = club.points >= 1200
    ? '🎉 Free Smash Classic unlocked — show this at any branch'
    : club.points >= 500
      ? '🍟 Free Classic Fries unlocked · ' + (1200 - club.points) + ' pts to a free Smash Classic'
      : `${500 - club.points} pts to free Classic Fries · 1,200 pts = free Smash Classic`;
}
drawClub();

/* ---------- addresses ---------- */
function getAddr() { try { return JSON.parse(localStorage.getItem(K.loc)) || []; } catch { return []; } }
function drawAddr() {
  const list = getAddr();
  $('#addr-list').innerHTML = list.length
    ? list.map((a, i) => `<div class="orderrow"><span>📍 ${esc(a)}</span><button class="act2 rmaddr" data-i="${i}" style="margin-left:auto;border:0;background:none;cursor:pointer">Remove</button></div>`).join('')
    : '<p style="opacity:.6;font-size:.9rem">Nothing saved yet. Add your usual spot and checkout gets even faster.</p>';
}
drawAddr();
$('#addr-add').addEventListener('click', () => {
  const v = $('#new-addr').value.trim();
  if (v.length < 5) { toast('Too short', 'Give us a real address 🙂'); return; }
  const list = getAddr(); list.push(v);
  localStorage.setItem(K.loc, JSON.stringify(list));
  $('#new-addr').value = '';
  drawAddr();
  toast('Address saved 📍');
});
document.addEventListener('click', (e) => {
  const b = e.target.closest('.rmaddr'); if (!b) return;
  const list = getAddr(); list.splice(+b.getAttribute('data-i'), 1);
  localStorage.setItem(K.loc, JSON.stringify(list));
  drawAddr();
});

/* ---------- profile ---------- */
const PKEY = 'crv-profile';
try {
  const p = JSON.parse(localStorage.getItem(PKEY) || '{}');
  $('#p-name').value = p.name || ''; $('#p-phone').value = p.phone || '';
  $('#p-email').value = p.email || ''; $('#p-spice').value = p.spice || $('#p-spice').options[0].text;
  if (p.name) $('#acct-sub').textContent = `Welcome back, ${p.name.split(' ')[0]}. The fryers missed you.`;
} catch { /* noop */ }
$('#profile-save').addEventListener('click', () => {
  localStorage.setItem(PKEY, JSON.stringify({
    name: $('#p-name').value.trim(), phone: $('#p-phone').value.trim(),
    email: $('#p-email').value.trim(), spice: $('#p-spice').value,
  }));
  toast('Profile saved ✓');
});
$('#wipe').addEventListener('click', () => {
  ['crv-bag', 'crv-orders', 'crv-club', 'crv-location', 'crv-profile'].forEach((k) => localStorage.removeItem(k));
  drawOrders(); drawClub(); drawAddr();
  toast('Demo data cleared', 'Fresh start, fresh fries');
});
