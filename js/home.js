/* ============================================================
   CRAVEHOUSE — home page
   ============================================================ */
import {
  mountShell, initFx, initReveals, foodCard, img, ngn, spice,
  addCustomLine, openItemModal,
} from './shell.js';
import {
  CRAVE_LIST, COMBOS, ITEM, LATE_ITEMS, LOCATIONS,
  REVIEWS, SOCIALS, FAQS, BUILDER, BUILDER_DISCOUNT,
} from './data.js';
import { buildTabs, renderCombos } from './menu.js';

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

mountShell('home');

/* ============ menu tabs ============ */
buildTabs($('#home-menu'));

/* ============ crave carousel ============ */
const track = $('#crave-track');
track.innerHTML = CRAVE_LIST.map((slug) => {
  const it = ITEM(slug);
  return it ? `<div class="cslide">${foodCard(it)}</div>` : '';
}).join('');

(() => {
  const prog = $('#crave-prog');
  const prev = $('[data-car="prev"]'), next = $('[data-car="next"]');
  let down = false, startX = 0, startL = 0, moved = 0, lastX = 0, vel = 0, momentum;
  track.addEventListener('pointerdown', (e) => {
    down = true; moved = 0; startX = lastX = e.clientX; startL = track.scrollLeft;
    cancelAnimationFrame(momentum);
    track.classList.add('dragging');
    track.setPointerCapture(e.pointerId);
  });
  track.addEventListener('pointermove', (e) => {
    if (!down) return;
    vel = lastX - e.clientX; lastX = e.clientX;
    const dx = e.clientX - startX;
    moved = Math.max(moved, Math.abs(dx));
    track.scrollLeft = startL - dx;
  });
  const up = () => {
    if (!down) return; down = false;
    track.classList.remove('dragging');
    let v = vel * 14;
    (function glide() {
      if (Math.abs(v) < .6) return;
      track.scrollLeft += v; v *= .92;
      momentum = requestAnimationFrame(glide);
    })();
  };
  track.addEventListener('pointerup', up);
  track.addEventListener('pointercancel', up);
  track.addEventListener('click', (e) => { if (moved > 8) { e.preventDefault(); e.stopPropagation(); } }, true);
  const step = () => (track.querySelector('.cslide')?.offsetWidth || 320) + 20;
  prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
  next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));
  const sync = () => {
    const max = track.scrollWidth - track.clientWidth;
    const p = max > 0 ? track.scrollLeft / max : 0;
    prog.style.width = (18 + p * 82) + '%';
    prev.disabled = track.scrollLeft < 8;
    next.disabled = track.scrollLeft > max - 8;
  };
  track.addEventListener('scroll', sync, { passive: true });
  addEventListener('resize', sync);
  sync();
})();

/* ============ combos ============ */
renderCombos($('#combos-grid'));

/* ============ builder ============ */
(() => {
  const stepsEl = $('#builder-steps'), optsEl = $('#builder-opts'),
    titleEl = $('#builder-title'), linesEl = $('#builder-lines'),
    totalEl = $('#builder-total'), saveEl = $('#builder-save'), addBtn = $('#builder-add');
  const state = { step: 0, picks: BUILDER.map(() => null) };

  const pickPrice = () => state.picks.reduce((a, s, i) => {
    if (!s) return a;
    const it = ITEM(s); return a + (it ? it.price : 0);
  }, 0);

  function draw() {
    const def = BUILDER[state.step];
    stepsEl.innerHTML = BUILDER.map((s, i) => {
      const cls = i === state.step ? 'act' : state.picks[i] ? 'done' : '';
      return `<button class="bstep ${cls}" data-bstep="${i}"><i>${state.picks[i] ? '✓' : i + 1}</i>${s.label.replace(/^Pick (Your |an )?/i, '')}</button>`;
    }).join('');
    titleEl.textContent = `${def.step} of ${def.of} — ${def.label}${def.optional ? ' (optional)' : ''}`;
    optsEl.innerHTML = def.from.map((slug) => {
      const it = ITEM(slug); if (!it) return '';
      const on = state.picks[state.step] === slug;
      return `<button class="bopt ${on ? 'act' : ''}" data-pick="${slug}" data-cursor="pick">
        <span class="chk">✓</span>
        <span class="im"><img src="${img(it.img, 400)}" alt="" loading="lazy"></span>
        <span class="n">${esc(it.name)}</span>
        <span class="p">${ngn(it.price)}</span>
      </button>`;
    }).join('') + (def.optional ? `<button class="bopt ${state.picks[state.step] === 'none' ? 'act' : ''}" data-pick="none" data-cursor="skip">
      <span class="chk">✓</span>
      <span class="im" style="display:grid;place-items:center;background:var(--char-3);font-size:2.2rem">🚫</span>
      <span class="n">No extra</span><span class="p">₦0</span></button>` : '');
    /* summary */
    linesEl.innerHTML = BUILDER.map((s, i) => {
      const p = state.picks[i];
      const it = p && p !== 'none' ? ITEM(p) : null;
      return `<div class="sl ${it ? '' : 'empty'}">
        <span class="k2">${s.label.replace(/^Pick (Your |an )?/i, '')}</span>
        <span class="v">${it ? `${esc(it.name)}<i>${ngn(it.price)}</i>` : p === 'none' ? 'Skipped' : '—'}</span>
      </div>`;
    }).join('');
    const raw = pickPrice();
    const total = Math.round(raw * BUILDER_DISCOUNT / 50) * 50;
    totalEl.textContent = ngn(total);
    saveEl.textContent = raw ? `You save ${ngn(raw - total)} with combo pricing` : '';
    addBtn.disabled = !state.picks[0] || !state.picks[1] || !state.picks[2];
  }
  stepsEl.addEventListener('click', (e) => {
    const b = e.target.closest('[data-bstep]'); if (!b) return;
    state.step = +b.getAttribute('data-bstep'); draw();
  });
  optsEl.addEventListener('click', (e) => {
    const b = e.target.closest('[data-pick]'); if (!b) return;
    const slug = b.getAttribute('data-pick');
    state.picks[state.step] = slug || null;
    if (state.step < BUILDER.length - 1) state.step += 1;
    draw();
  });
  addBtn.addEventListener('click', () => {
    const parts = state.picks.map((s) => (s && s !== 'none' ? ITEM(s)?.name : null)).filter(Boolean);
    if (!parts.length) return;
    const raw = pickPrice();
    const total = Math.round(raw * BUILDER_DISCOUNT / 50) * 50;
    addCustomLine({
      name: 'My Crave Combo',
      price: total,
      img: img(ITEM(state.picks[0]).img, 400),
      note: parts.join(' · '),
    });
    state.picks = BUILDER.map(() => null); state.step = 0; draw();
  });
  draw();
})();

/* ============ late night ============ */
$('#late-menu').innerHTML = LATE_ITEMS.map((slug) => {
  const it = ITEM(slug); if (!it) return '';
  return `<div class="lnrow">
    <span class="im"><img src="${img(it.img, 400)}" alt="" loading="lazy"></span>
    <span><span class="n">${esc(it.name)}</span><br><span class="d">${esc(it.desc.split('.')[0])}.</span></span>
    <span class="p">${ngn(it.price)}</span>
    <button class="addbtn" data-add="${slug}" aria-label="Add ${esc(it.name)} to bag" style="padding:.55rem .9rem">+</button>
  </div>`;
}).join('');

/* ============ locations ============ */
(() => {
  const map = $('#loc-map'), list = $('#loc-list');
  map.innerHTML = LOCATIONS.map((l) =>
    `<button class="mappin" style="left:${l.pin.x}%;top:${l.pin.y}%" data-loc="${l.id}">${esc(l.name.replace('Cravehouse ', ''))}</button>`).join('');
  list.innerHTML = LOCATIONS.map((l) => `
    <article class="loccard" data-loc="${l.id}" tabindex="0" role="button" aria-label="${esc(l.name)}">
      <div class="r1">
        <span class="n">${esc(l.name)}</span>
        <span class="badge" style="color:${l.late ? 'var(--orng)' : 'var(--grn)'};border-color:currentColor;background:none;backdrop-filter:none">
          <span class="pulse" style="background:${l.late ? 'var(--orng)' : 'var(--grn)'}"></span>${l.late ? 'Open late' : 'Open now'}</span>
      </div>
      <p class="addr">${esc(l.addr)} · ${esc(l.hours)}</p>
      <div class="tags">${l.modes.map((m) => `<span class="tag">${m}</span>`).join('')}</div>
      <a class="dirs" href="https://maps.google.com/?q=${encodeURIComponent(l.addr)}" target="_blank" rel="noopener">Get directions →</a>
    </article>`).join('');
  const setAct = (id) => {
    $$('[data-loc]').forEach((el) => el.classList.toggle('act', el.getAttribute('data-loc') === id));
  };
  setAct(LOCATIONS[0].id);
  [...$$('.loccard'), ...$$('.mappin')].forEach((el) => {
    el.addEventListener('click', (e) => { if (!e.target.closest('a')) setAct(el.getAttribute('data-loc')); });
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter') setAct(el.getAttribute('data-loc')); });
  });
})();

/* ============ social ============ */
$('#social-grid').innerHTML = SOCIALS.map((s) => `
  <a class="socitem rv" href="#" aria-label="${esc(s.alt)} — by ${esc(s.h)}">
    <img src="${img(s.img, 400)}" alt="${esc(s.alt)}" loading="lazy">
    <span class="h">${esc(s.h)}</span>
  </a>`).join('');

/* ============ reviews ============ */
(() => {
  const track = $('#rev-track'), dots = $('#rev-dots');
  track.innerHTML = REVIEWS.map((r) => `
    <div class="revslide"><div class="revcard">
      <span class="stars">${'★'.repeat(r.s)}${'☆'.repeat(5 - r.s)}</span>
      <q>${esc(r.q)}</q>
      <div class="who"><span class="av">${esc(r.n[0])}</span><span><span class="n">${esc(r.n)}</span><br><span class="w">${esc(r.w)}</span></span></div>
    </div></div>`).join('');
  const pages = REVIEWS.length;
  let i = 0, timer = null;
  dots.innerHTML = REVIEWS.map((_, d) => `<button data-dot="${d}" aria-label="Go to review ${d + 1}"></button>`).join('');
  const go = (n) => {
    i = (n + pages) % pages;
    const slide = track.querySelector('.revslide');
    track.style.transform = `translateX(${-i * slide.getBoundingClientRect().width}px)`;
    $$('[data-dot]', dots).forEach((d, di) => d.classList.toggle('act', di === i));
  };
  const auto = () => { clearInterval(timer); timer = setInterval(() => go(i + 1), 4200); };
  $('[data-rev="prev"]').addEventListener('click', () => { go(i - 1); auto(); });
  $('[data-rev="next"]').addEventListener('click', () => { go(i + 1); auto(); });
  dots.addEventListener('click', (e) => { const d = e.target.closest('[data-dot]'); if (d) { go(+d.getAttribute('data-dot')); auto(); } });
  addEventListener('resize', () => go(i));
  go(0); auto();
})();

/* ============ faq ============ */
$('#faq-list').innerHTML = FAQS.map((f, i) => `
  <div class="faqit rv" style="--d:${i * .05}s">
    <button class="q" aria-expanded="false">${esc(f.q)}<span class="ic">+</span></button>
    <div class="a"><p>${esc(f.a)}</p></div>
  </div>`).join('');
$('#faq-list').addEventListener('click', (e) => {
  const btn = e.target.closest('.q'); if (!btn) return;
  const it = btn.closest('.faqit');
  const open = it.classList.contains('open');
  $$('.faqit', $('#faq-list')).forEach((x) => {
    x.classList.remove('open');
    $('.a', x).style.maxHeight = '0';
    $('.q', x).setAttribute('aria-expanded', 'false');
  });
  if (!open) {
    it.classList.add('open');
    const a = $('.a', it);
    a.style.maxHeight = a.scrollHeight + 'px';
    btn.setAttribute('aria-expanded', 'true');
  }
});

/* ============ fx: hero + special parallax ============ */
initFx();
initReveals();

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!reduced) {
  /* hero cursor-follow food (img inside, outer keeps scroll parallax) */
  const hero = $('.hero'), items = $$('.hero .stage .item');
  hero.addEventListener('pointermove', (e) => {
    const r = hero.getBoundingClientRect();
    const cx = (e.clientX - r.left) / r.width - .5;
    const cy = (e.clientY - r.top) / r.height - .5;
    items.forEach((el) => {
      const d = +el.getAttribute('data-depth') || 20;
      const im = el.querySelector('img');
      if (im) { im.style.transition = 'transform .6s cubic-bezier(.2,.8,.2,1)'; im.style.transform = `translate(${cx * d}px, ${cy * d}px)`; }
    });
  });
  hero.addEventListener('pointerleave', () => {
    items.forEach((el) => { const im = el.querySelector('img'); if (im) im.style.transform = ''; });
  });

  window.addEventListener('load', () => {
    if (!window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);
    /* hero burger drift */
    $$('.hero .stage .item').forEach((el) => {
      const rot = parseFloat(getComputedStyle(el).getPropertyValue('--rot')) || 0;
      if (rot) gsap.set(el, { rotation: rot });
      gsap.to(el, {
        y: () => -(+el.getAttribute('data-depth') || 20) * 1.6,
        ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: .6 },
      });
    });
    /* special chips float */
    $$('.special .chip').forEach((el, i) => {
      gsap.to(el, {
        y: (i % 2 ? -1 : 1) * (+el.getAttribute('data-depth') || 20),
        ease: 'none',
        scrollTrigger: { trigger: '#special', start: 'top bottom', end: 'bottom top', scrub: .8 },
      });
      gsap.to(el, { y: '+=10', duration: 1.6 + i * .3, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    });
    gsap.from('.special .burger', {
      scale: .8, rotate: -8, ease: 'power2.out',
      scrollTrigger: { trigger: '#special', start: 'top 75%' }, duration: 1,
    });
    /* about images tilt */
    gsap.to('.imgstack .b', {
      rotate: 8, y: -26, ease: 'none',
      scrollTrigger: { trigger: '.about-t', start: 'top bottom', end: 'bottom top', scrub: 1 },
    });
    /* cta burger rise */
    gsap.from('.finalcta .img', {
      y: 120, ease: 'power2.out', duration: 1,
      scrollTrigger: { trigger: '.finalcta', start: 'top 70%' },
    });
  });
}
