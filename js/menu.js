/* ============================================================
   CRAVEHOUSE — menu page + shared menu-tabs builder
   ============================================================ */
import {
  mountShell, initFx, initReveals, foodCard, openItemModal, img, ngn,
} from './shell.js';
import { CATS, byCat, COMBOS } from './data.js';

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

/* ---------- shared: category tabs + card grid ---------- */
export function buildTabs(root) {
  if (!root) return;
  const tabs = $('.tabs', root);
  const grid = $('.mgrid', root);
  let cur = new URL(location.href).searchParams.get('cat') || 'burgers';
  if (!CATS.some((c) => c.id === cur)) cur = 'burgers';
  tabs.innerHTML = CATS.map((c) =>
    `<button class="tabbtn ${c.id === cur ? 'act' : ''}" role="tab" aria-selected="${c.id === cur}" data-cat="${c.id}">${c.label}</button>`).join('');
  const draw = (cat) => {
    grid.innerHTML = byCat(cat).map((it, i) =>
      foodCard(it).replace('class="foodcard"', `class="foodcard" style="animation-delay:${i * 45}ms"`)).join('');
  };
  draw(cur);
  tabs.addEventListener('click', (e) => {
    const b = e.target.closest('[data-cat]'); if (!b) return;
    cur = b.getAttribute('data-cat');
    $$('[data-cat]', tabs).forEach((x) => {
      const on = x === b;
      x.classList.toggle('act', on);
      x.setAttribute('aria-selected', on);
    });
    draw(cur);
  });
}

/* ---------- shared: combo deal cards ---------- */
export function renderCombos(el) {
  if (!el) return;
  el.innerHTML = COMBOS.map((c, i) => `
    <article class="combocard ${c.feat ? 'feat' : ''} rv" style="--d:${i * .08}s" data-cursor="add">
      <span class="tag save">Save ${ngn(c.save)}</span>
      <div class="im"><img src="${img(c.img, 800)}" alt="${esc(c.name)}" loading="lazy"></div>
      <div class="body">
        <div class="n">${esc(c.name)}</div>
        <ul class="inc">${c.includes.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
        <p style="font-size:.82rem;opacity:.65">${esc(c.desc)}</p>
        <div class="row">
          <span class="price"><small>${ngn(c.was)}</small>${ngn(c.price)}</span>
          <button class="addbtn" data-add="${c.slug}" aria-label="Add ${esc(c.name)} to bag">+ Add</button>
        </div>
      </div>
    </article>`).join('');
}

/* ---------- menu page bootstrap ---------- */
if (document.body.dataset.page === 'menu') {
  mountShell('menu');
  buildTabs($('#menu-root'));
  renderCombos($('#deals-grid'));
  initFx();
  initReveals();
  /* deep links: ?open=slug, ?cat= */
  const open = new URL(location.href).searchParams.get('open');
  if (open) openItemModal(open);
}
