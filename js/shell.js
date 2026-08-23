/* ============================================================
   CRAVEHOUSE — shared shell runtime
   nav / mobile nav / search / bag drawer / cursor / fx / state
   ============================================================ */
import {
  K, ITEMS, COMBOS, ITEM, isCombo, ADDONS, SIZES,
  FREE_DELIVERY_OVER, ngn, spice,
} from './data.js';

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

/* ---------- image helper ---------- */
export const img = (name, w = 800) => `assets/img/${name}@${w}.webp`;

/* ---------- icons ---------- */
const I = {
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/></svg>',
  user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-3.6 4.5-5 8-5s6.5 1.4 8 5"/></svg>',
  bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8h14l-1.2 12.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 8Z"/><path d="M8.5 10V6.5a3.5 3.5 0 0 1 7 0V10"/></svg>',
  burger: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M3.5 9.5h17M3.5 14.5h17"/><path d="M4 6.5c1-2.2 4-3 8-3s7 .8 8 3M5 18.5h14"/></svg>',
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11 12 4l8 7"/><path d="M6 10v10h12V10"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h10"/></svg>',
  orders: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12v18l-2-1.6-2 1.6-2-1.6L10 21l-2-1.6L6 21Z"/><path d="M9 8h6M9 12h6"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h15M13 5.5 19.5 12 13 18.5"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
};

/* ---------- toast ---------- */
let toastT = null;
export function toast(msg, sub) {
  let t = $('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); }
  t.innerHTML = `<b>${esc(msg)}</b>${sub ? `<span style="display:block;font-family:var(--sans);font-weight:600;font-size:.7rem;letter-spacing:.04em;margin-top:.1rem">${esc(sub)}</span>` : ''}`;
  t.classList.add('show');
  clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove('show'), 2600);
}

/* ---------- bag state ---------- */
export const bag = {
  read() { try { return JSON.parse(localStorage.getItem(K.bag)) || []; } catch { return []; } },
  write(items) { localStorage.setItem(K.bag, JSON.stringify(items)); syncCounts(true); },
  clear() { localStorage.removeItem(K.bag); syncCounts(true); },
};
export function lineKey(l) { return `${l.slug}|${l.size}|${[...l.addons].sort().join('+')}`; }
export function unitOf(l) {
  if (l.custom) return l.custom.price;
  const it = ITEM(l.slug); if (!it) return 0;
  const sd = isCombo(l.slug) ? 0 : (SIZES.find((s) => s.id === l.size)?.delta || 0);
  const ad = (l.addons || []).reduce((a, id) => a + (ADDONS.find((x) => x.id === id)?.price || 0), 0);
  return it.price + sd + ad;
}
export function lineMeta(l) {
  if (l.custom) return { name: l.custom.name, img: l.custom.img, opts: l.custom.note || '' };
  const it = ITEM(l.slug);
  if (!it) return null;
  const sizeL = l.size === 'large' ? 'Large' : l.size === 'combo' ? 'Combo' : 'Regular';
  const adL = (l.addons || []).map((a) => ADDONS.find((x) => x.id === a)?.name).filter(Boolean).join(' · ');
  return { name: it.name, img: it.img, opts: sizeL + (adL ? ' · ' + adL : '') };
}
export function addToBag(slug, { size = 'regular', addons = [], qty = 1 } = {}) {
  const it = ITEM(slug); if (!it) return;
  if (isCombo(slug)) size = 'combo';
  const items = bag.read();
  const line = { slug, size, addons, qty };
  const ex = items.find((l) => lineKey(l) === lineKey(line));
  if (ex) ex.qty = Math.min(20, ex.qty + qty); else items.push(line);
  bag.write(items);
  toast('Added to bag ✓', it.name);
  openBag();
}
export function addCustomLine({ name, price, img: im, note, qty = 1 }) {
  const items = bag.read();
  items.push({ slug: 'custom', size: 'custom', addons: [], qty, custom: { name, price, img: im, note } });
  bag.write(items);
  toast('Added to bag ✓', name);
  openBag();
}
export function bagTotals(items = bag.read()) {
  const sub = items.reduce((a, l) => a + unitOf(l) * l.qty, 0);
  const count = items.reduce((a, l) => a + l.qty, 0);
  const freeLeft = Math.max(0, FREE_DELIVERY_OVER - sub);
  return { sub, count, freeLeft };
}

function syncCounts(pop = false) {
  const { count } = bagTotals();
  $$('[data-bag-count]').forEach((el) => {
    el.textContent = count;
    el.style.display = count ? '' : 'none';
    if (pop && count) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
  });
}

/* ---------- overlays ---------- */
function anyOverlayOpen() { return $('.bag.open') || $('.search.open') || $('.mmenu.open') || $('.modal-veil.open'); }
function lockScroll() {
  const lock = anyOverlayOpen();
  document.documentElement.classList.toggle('locked', lock);
  if (window.__lenis) lock ? window.__lenis.stop() : window.__lenis.start();
}
export function closeOverlays() {
  $$('.bag,.search,.mmenu,.modal-veil').forEach((el) => el.classList.remove('open'));
  $('.veil')?.classList.remove('on');
  lockScroll();
}

/* ---------- bag drawer ---------- */
export function openBag() { closeOverlays(); renderBag(); $('.bag')?.classList.add('open'); $('.veil')?.classList.add('on'); lockScroll(); }
function renderBag() {
  const items = bag.read();
  const box = $('.bag .items');
  const { sub, count, freeLeft } = bagTotals(items);
  $('.bag .bhead .t').innerHTML = `Your Bag <i>(${count})</i>`;
  const sb = $('.bag .ships_bar');
  if (!count) { sb.style.display = 'none'; }
  else {
    sb.style.display = '';
    const pct = Math.min(100, (sub / FREE_DELIVERY_OVER) * 100);
    sb.querySelector('.msg').innerHTML = freeLeft
      ? `You're <b>${ngn(freeLeft)}</b> away from <b>free delivery</b>`
      : `Free delivery unlocked — nice one 🎉`;
    sb.querySelector('.trk i').style.width = pct + '%';
  }
  if (!count) {
    box.innerHTML = `<div class="empty">
      <svg width="70" height="70" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" opacity=".35"><path d="M5 8h14l-1.2 12.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 8Z"/><path d="M8.5 10V6.5a3.5 3.5 0 0 1 7 0V10"/></svg>
      <div class="e1">Your bag is hungry.</div>
      <p>It's empty, actually. Fix that immediately.</p>
      <a class="btn" href="menu.html">See the menu</a></div>`;
  } else {
    box.innerHTML = items.map((l, i) => {
      const m = lineMeta(l); if (!m) return '';
      return `<div class="bitem" data-i="${i}">
        <div class="im"><img src="${m.img.startsWith('assets/') ? m.img : img(m.img, 400)}" alt="${esc(m.name)}" loading="lazy"></div>
        <div>
          <div class="n">${esc(m.name)}</div>
          <div class="opts">${esc(m.opts)}</div>
          <div class="row">
            <span class="qty">
              <button data-q="-1" aria-label="Decrease quantity">−</button>
              <input value="${l.qty}" inputmode="numeric" aria-label="Quantity" readonly>
              <button data-q="1" aria-label="Increase quantity">+</button>
            </span>
            <span class="price">${ngn(unitOf(l) * l.qty)}</span>
          </div>
          <button class="rm">Remove</button>
        </div></div>`;
    }).join('');
  }
  $('.bag .totrow .v').innerHTML = `${ngn(sub)}<small>+ delivery at checkout</small>`;
  const co = $('.bag .bfoot .btn');
  if (co) { co.classList.toggle('ghost', !count); co.textContent = count ? 'Checkout →' : 'Start an order'; }
}

/* ---------- search ---------- */
function openSearch() { closeOverlays(); $('.search')?.classList.add('open'); lockScroll(); setTimeout(() => $('.search input')?.focus(), 80); renderSearch(''); }
function renderSearch(q) {
  const res = $('.search .res');
  const pool = [
    ...ITEMS.map((i) => ({ ...i, type: 'item' })),
    ...COMBOS.map((c) => ({ ...c, type: 'combo', cat: 'combos' })),
  ];
  const ql = q.trim().toLowerCase();
  const hits = ql
    ? pool.filter((i) => [i.name, i.desc, i.cat, ...(i.ingredients || [])].join(' ').toLowerCase().includes(ql))
    : pool.filter((i) => i.flag);
  $('.search .hint').textContent = ql
    ? (hits.length ? `${hits.length} craving${hits.length > 1 ? 's' : ''} found` : 'No luck — try “burger”, “fries”, “shake”…')
    : 'Popular right now';
  res.innerHTML = hits.slice(0, 12).map((i) => `
    <button class="srchit" data-slug="${i.slug}">
      <span class="im"><img src="${img(i.img, 400)}" alt="" loading="lazy"></span>
      <span><span class="n">${esc(i.name)}</span><span class="p">${ngn(i.price)}</span></span>
    </button>`).join('');
}

/* ---------- food card renderer (shared) ---------- */
export function foodCard(it, { link = true } = {}) {
  const flag = it.flag ? `<span class="tag ${/hot|late/i.test(it.flag) ? 'r' : ''}">${esc(it.flag)}</span>` : '';
  return `<article class="foodcard" data-slug="${it.slug}" ${link ? 'data-cursor="view"' : ''} tabindex="0" role="button" aria-label="View ${esc(it.name)}">
    <div class="im">${flag}<img src="${img(it.img, 800)}" alt="${esc(it.name)}" loading="lazy"></div>
    <div class="body">
      <div class="n">${esc(it.name)}</div>
      <div class="d">${esc(it.desc || '')}</div>
      <div class="meta"><span class="cal">${it.cal ? it.cal + ' kcal' : ''}</span>${spice(it.spice || 0)}</div>
      <div class="row">
        <span class="price">${it.was ? `<small>${ngn(it.was)}</small>` : ''}${ngn(it.price)}</span>
        <button class="addbtn" data-add="${it.slug}" aria-label="Add ${esc(it.name)} to bag">${I.plus}<span>Add</span></button>
      </div>
    </div></article>`;
}

/* ---------- mount shell ---------- */
export function mountShell(active = 'home') {
  const links = [
    ['menu', 'Menu', 'menu.html'],
    ['deals', 'Deals', 'menu.html#deals'],
    ['locations', 'Locations', 'index.html#locations'],
    ['about', 'About', 'about.html'],
  ];
  document.body.insertAdjacentHTML('afterbegin', `
  <div class="veil" data-close></div>
  <div class="anno">Now delivering till <b>3AM</b> in Surulere · Free delivery over ${ngn(FREE_DELIVERY_OVER)}</div>
  <header class="hdr">
    <div class="bar">
      <a class="logo" href="index.html" data-cursor="home">Crave<em>house</em></a>
      <nav aria-label="Primary">
        ${links.map(([k, l, h]) => `<a href="${h}" class="${active === k ? 'act' : ''}">${l}</a>`).join('')}
      </nav>
      <div class="acts">
        <button class="icobtn" data-open-search aria-label="Search">${I.search}</button>
        <a class="icobtn" href="account.html" aria-label="Account" data-cursor="you">${I.user}</a>
        <button class="icobtn" data-open-bag aria-label="Open bag">${I.bag}<span class="cnt" data-bag-count style="display:none">0</span></button>
        <a class="btn order-cta" href="order.html" data-mag>Order now ${I.arrow}</a>
        <button class="icobtn menubtn" data-open-menu aria-label="Menu">${I.menu}</button>
      </div>
    </div>
  </header>
  <div class="mmenu" role="dialog" aria-label="Menu">
    <button class="x" data-close aria-label="Close menu">✕</button>
    ${links.map(([k, l, h], i) => `<a class="big" href="${h}">${l}<i>0${i + 1}</i></a>`).join('')}
    <a class="big" href="order.html">Order now<i>→</i></a>
    <div class="foot">
      <a href="account.html">Account</a><a href="order.html#track">Track order</a><a href="about.html#faq">FAQ</a>
    </div>
  </div>
  <div class="search" role="dialog" aria-label="Search">
    <button class="qx" data-close aria-label="Close search">✕</button>
    <label for="crv-search">What are you craving?</label>
    <input id="crv-search" type="search" placeholder="Burgers, fries, shakes…" autocomplete="off">
    <p class="hint" style="margin-bottom:1rem"></p>
    <div class="res"></div>
  </div>
  <aside class="bag" role="dialog" aria-label="Your bag">
    <div class="bhead"><div class="t">Your Bag <i>(0)</i></div><button class="bx" data-close aria-label="Close bag">✕</button></div>
    <div class="ships_bar" style="display:none"><span class="msg"></span><span class="trk"><i></i></span></div>
    <div class="items"></div>
    <div class="bfoot">
      <div class="totrow"><span>Subtotal</span><span class="v">₦0<small></small></span></div>
      <a class="btn" href="order.html">Checkout →</a>
    </div>
  </aside>`);

  /* mobile bottom nav */
  document.body.insertAdjacentHTML('beforeend', `
  <nav class="mnav" aria-label="Quick">
    <a href="index.html" class="${active === 'home' ? 'act' : ''}">${I.home}<span>Home</span></a>
    <a href="menu.html" class="${active === 'menu' ? 'act' : ''}">${I.menu}<span>Menu</span></a>
    <button class="bagmob" data-open-bag aria-label="Open bag">${I.bag}<span>Bag</span><span class="cnt" data-bag-count style="display:none">0</span></button>
    <a href="order.html" class="${active === 'order' ? 'act' : ''}">${I.orders}<span>Orders</span></a>
    <a href="account.html" class="${active === 'account' ? 'act' : ''}">${I.user}<span>Account</span></a>
  </nav>
  <footer class="ftr">
    <div class="grid">
      <div>
        <a class="logo" href="index.html">Crave<em style="color:var(--red)">house</em></a>
        <p class="blurb">Fast food that feels special. Made to order, delivered hot, open late.</p>
        <div class="soc">
          <a href="#" aria-label="Instagram"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg></a>
          <a href="#" aria-label="TikTok"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 17.5a3 3 0 1 0 3 3V4c.6 2.6 2.4 4.3 5 4.5"/></svg></a>
          <a href="#" aria-label="X"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 4l16 16M20 4 4 20"/></svg></a>
        </div>
      </div>
      <div><h4>Explore</h4><ul>
        <li><a href="menu.html">Full menu</a></li>
        <li><a href="menu.html#deals">Combo deals</a></li>
        <li><a href="index.html#locations">Locations</a></li>
        <li><a href="about.html">Our story</a></li>
      </ul></div>
      <div><h4>Help</h4><ul>
        <li><a href="order.html#track">Track your order</a></li>
        <li><a href="about.html#faq">FAQ</a></li>
        <li><a href="order.html">Delivery info</a></li>
        <li><a href="account.html">Crave Club</a></li>
      </ul></div>
      <div><h4>Legal</h4><ul>
        <li><a href="#">Terms</a></li><li><a href="#">Privacy</a></li><li><a href="#">Cookies</a></li>
        <li><a href="#">Allergens</a></li>
      </ul></div>
    </div>
    <div class="big" aria-hidden="true">Cravehouse</div>
    <div class="bar">
      <span>© 2026 Cravehouse. Come hungry. Leave happy.</span>
      <span>Lagos, Nigeria · Made with heat</span>
    </div>
  </footer>`);

  /* ---- wiring ---- */
  document.addEventListener('click', (e) => {
    const t = e.target;
    const clos = t.closest('[data-close], .veil');
    if (clos) { closeOverlays(); return; }
    if (t.closest('[data-open-search]')) { openSearch(); return; }
    if (t.closest('[data-open-bag]')) { openBag(); return; }
    if (t.closest('[data-open-menu]')) { closeOverlays(); $('.mmenu')?.classList.add('open'); lockScroll(); return; }
    const add = t.closest('[data-add]');
    if (add) { e.stopPropagation(); e.preventDefault(); quickAdd(add.getAttribute('data-add')); return; }
    const hit = t.closest('.srchit');
    if (hit) {
      const slug = hit.getAttribute('data-slug');
      if (window.__crvOpen) { closeOverlays(); window.__crvOpen(slug); }
      else location.href = 'menu.html?open=' + slug;
      return;
    }
    /* card click → open detail */
    const card = t.closest('.foodcard');
    if (card && !t.closest('.addbtn')) {
      const slug = card.getAttribute('data-slug');
      cardClick(slug);
    }
    /* bag qty / remove */
    const bitem = t.closest('.bitem');
    if (bitem) {
      const i = +bitem.getAttribute('data-i');
      const items = bag.read();
      if (t.closest('[data-q]')) {
        items[i].qty = Math.max(1, Math.min(20, items[i].qty + (+t.closest('[data-q]').getAttribute('data-q'))));
        if (items[i].qty <= 0) items.splice(i, 1);
        bag.write(items); renderBag();
      } else if (t.closest('.rm')) { items.splice(i, 1); bag.write(items); renderBag(); }
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeOverlays();
    if (e.key === 'Enter' && document.activeElement?.classList?.contains('foodcard')) {
      cardClick(document.activeElement.getAttribute('data-slug'));
    }
  });
  $('.search input')?.addEventListener('input', (e) => renderSearch(e.target.value));

  syncCounts();
}

function cardClick(slug) { openItemModal(slug); }
function quickAdd(slug) {
  const it = ITEM(slug);
  if (!it) return;
  if (isCombo(slug)) addToBag(slug, { qty: 1 });
  else openItemModal(slug);
}

/* ---------- food detail / customize modal ---------- */
const modalState = { slug: null, size: 'regular', addons: [], qty: 1 };
function ensureModal() {
  if ($('.modal-veil')) return;
  document.body.insertAdjacentHTML('beforeend', `
  <div class="modal-veil" data-close-bg>
    <div class="modal" role="dialog" aria-modal="true" aria-label="Customize item">
      <div class="im"><span class="mflag"></span><img alt=""></div>
      <div class="body">
        <div class="mth">
          <div><div class="n"></div><div class="meta"></div></div>
          <button class="mx" data-close aria-label="Close">✕</button>
        </div>
        <p class="d"></p>
        <div class="optg sizes"><div class="ot">Size <span></span></div><div class="pills"></div></div>
        <div class="optg addons"><div class="ot">Make it yours <span>Optional</span></div><div class="pills"></div></div>
        <div class="foot">
          <span class="price"><small>Total</small><span class="pv">₦0</span></span>
          <span class="qty">
            <button data-mq="-1" aria-label="Decrease quantity">−</button>
            <input value="1" readonly aria-label="Quantity">
            <button data-mq="1" aria-label="Increase quantity">+</button>
          </span>
          <button class="btn m-add">Add to bag</button>
        </div>
      </div>
    </div>
  </div>`);
  const v = $('.modal-veil');
  v.addEventListener('click', (e) => {
    if (!e.target.closest('.modal') || e.target.closest('[data-close]')) closeOverlays();
    const sz = e.target.closest('.pill.size');
    if (sz) { modalState.size = sz.getAttribute('data-id'); syncModal(); }
    const ad = e.target.closest('.pill.addon');
    if (ad) {
      const id = ad.getAttribute('data-id');
      modalState.addons = modalState.addons.includes(id)
        ? modalState.addons.filter((x) => x !== id) : [...modalState.addons, id];
      syncModal();
    }
    const q = e.target.closest('[data-mq]');
    if (q) { modalState.qty = Math.max(1, Math.min(20, modalState.qty + (+q.getAttribute('data-mq')))); syncModal(); }
    if (e.target.closest('.m-add')) {
      const b = e.target.closest('.m-add');
      addToBag(modalState.slug, { size: modalState.size, addons: modalState.addons, qty: modalState.qty });
      b.classList.add('added'); b.textContent = 'Added to bag ✓';
      setTimeout(() => { b.classList.remove('added'); b.textContent = 'Add to bag'; }, 1600);
    }
  });
}
function syncModal() {
  const it = ITEM(modalState.slug); if (!it) return;
  const v = $('.modal-veil');
  $$('.pill.size', v).forEach((p) => p.classList.toggle('act', p.getAttribute('data-id') === modalState.size));
  $$('.pill.addon', v).forEach((p) => p.classList.toggle('act', modalState.addons.includes(p.getAttribute('data-id'))));
  $('.qty input', v).value = modalState.qty;
  $('.pv', v).textContent = ngn(unitPrice(modalState.slug, modalState.size, modalState.addons) * modalState.qty);
}
export function openItemModal(slug) {
  const it = ITEM(slug); if (!it) return;
  ensureModal();
  Object.assign(modalState, { slug, size: isCombo(slug) ? 'combo' : 'regular', addons: [], qty: 1 });
  const v = $('.modal-veil');
  $('.modal .im img', v).src = img(it.img, 800);
  $('.modal .im img', v).alt = it.name;
  $('.mflag', v).innerHTML = it.flag ? `<span class="tag ${/hot|late/i.test(it.flag) ? 'r' : ''}">${esc(it.flag)}</span>` : '';
  $('.modal .n', v).textContent = it.name;
  $('.modal .meta', v).innerHTML = `<span>${it.cal ? it.cal + ' kcal' : 'Combo'}</span>${spice(it.spice || 0)}<span style="text-transform:capitalize">${it.cat || 'combo'}</span>`;
  $('.modal .d', v).textContent = it.desc || '';
  /* sizes */
  const sg = $('.optg.sizes', v);
  if (isCombo(slug)) { sg.style.display = 'none'; }
  else {
    sg.style.display = '';
    $('.optg.sizes .ot span', v).textContent = '';
    $('.optg.sizes .pills', v).innerHTML = SIZES.map((s) =>
      `<button class="pill size" data-id="${s.id}">${s.name}${s.delta ? `<small>+${ngn(s.delta)}</small>` : ''}</button>`).join('');
  }
  /* addons eligible */
  const elig = ADDONS.filter((a) => a.cats.includes(it.cat || 'combos'));
  const ag = $('.optg.addons', v);
  if (!elig.length) ag.style.display = 'none';
  else {
    ag.style.display = '';
    $('.optg.addons .pills', v).innerHTML = elig.map((a) =>
      `<button class="pill addon" data-id="${a.id}">${a.name}<small>+${ngn(a.price)}</small></button>`).join('');
  }
  syncModal();
  closeOverlays();
  v.classList.add('open');
  lockScroll();
}
window.__crvOpen = openItemModal;

/* ---------- global fx ---------- */
export function initFx({ cursor = true } = {}) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* lenis smooth scroll */
  if (!reduced && window.Lenis) {
    const lenis = new window.Lenis({ duration: 1.05, smoothWheel: true });
    window.__lenis = lenis;
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
    lenis.on('scroll', () => window.ScrollTrigger?.update());
  }
  /* header state */
  const hdr = $('.hdr');
  const onScroll = () => hdr?.classList.toggle('scrolled', (window.scrollY || 0) > 30);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* reveals */
  initReveals();

  /* gsap scrolltrigger defaults */
  if (window.gsap && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  /* magnetic */
  if (!reduced) $$('[data-mag]').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .18}px, ${(e.clientY - r.top - r.height / 2) * .28}px)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });

  /* cursor */
  if (cursor && matchMedia('(pointer:fine)').matches && !reduced) {
    document.documentElement.classList.add('has-cursor');
    const c = document.createElement('div'); c.className = 'cursor';
    c.innerHTML = '<span class="cur-label"></span>';
    document.body.appendChild(c);
    let x = innerWidth / 2, y = innerHeight / 2, tx = x, ty = y;
    addEventListener('pointermove', (e) => { tx = e.clientX; ty = e.clientY; });
    (function loop() {
      x += (tx - x) * .22; y += (ty - y) * .22;
      c.style.transform = `translate(${x}px,${y}px)`;
      requestAnimationFrame(loop);
    })();
    document.addEventListener('pointerover', (e) => {
      const drag = e.target.closest('.car-track');
      const t = e.target.closest('a,button,[data-cursor],input,select,textarea,.foodcard');
      const label = t?.getAttribute?.('data-cursor') || (drag ? 'drag' : '');
      c.classList.toggle('is-hover', !!t && !label);
      c.classList.toggle('is-labelled', !!label);
      c.querySelector('.cur-label').textContent = label || '';
    });
    document.addEventListener('pointerdown', () => c.classList.add('is-down'));
    document.addEventListener('pointerup', () => c.classList.remove('is-down'));
  }

  /* page fade */
  document.documentElement.classList.add('loaded');
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a) return;
    const href = a.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('http') || href.startsWith('mailto') || a.target === '_blank') return;
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    document.documentElement.classList.remove('loaded');
    document.documentElement.classList.add('leaving');
    setTimeout(() => { location.href = href; }, 180);
  });

  /* anchor smooth */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"], a[href*=".html#"]');
    if (!a) return;
    const id = a.getAttribute('href').split('#')[1];
    const target = id && document.getElementById(id);
    if (target) {
      e.preventDefault(); closeOverlays();
      (window.__lenis ? window.__lenis.scrollTo(target, { offset: -70 }) : target.scrollIntoView({ behavior: 'smooth' }));
      history.replaceState(null, '', '#' + id);
    }
  });
}

export function initReveals() {
  const io = new IntersectionObserver((ents) => {
    ents.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
  $$('.rv,.hl').forEach((el) => io.observe(el));
}

export { ngn, spice, I };
