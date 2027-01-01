/* always use the secure address, and do not work inside another website's frame */
if (location.protocol === 'http:' && /(^|\.)hlbplux\.com$/.test(location.hostname)) location.replace('https:' + location.href.slice(5));
if (!window.HLB && self !== top) { document.documentElement.classList.add('framed'); try { top.location = location.href; } catch {} }
(() => {
const R = document.documentElement.dataset.root, S = document.documentElement.dataset.suf || '', WA = 'https://wa.me/233552195047?text=';
const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
const money = n => 'GH₵' + n.toLocaleString('en-GH', {minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2});
const el = (t, a = {}, ...k) => { const e = document.createElement(t); for (const i in a) i in e && i !== 'href' ? e[i] = a[i] : e.setAttribute(i, a[i]); e.append(...k); return e; };
/* the single file preview sets HLB; the real site does not */
const X = window.HLB || {}, asset = p => X.asset ? X.asset(p) : R + p, url = u => X.url ? X.url(u) : R + u + S;
const send = t => { const w = window.open(wa(t), '_blank'); if (w) w.opener = null; else location.href = wa(t); };
const wa = t => WA + encodeURIComponent(t);

/* old one page links such as #p-led-bulb-12w and #shop-lighting open the new pages */
if (!window.HLB && document.body.dataset.page === 'home' && location.hash.length > 1) {
  const h = location.hash.slice(1), plain = ['shop','about','services','faq','contact','delivery-returns','brands','guides','checkout'];
  const to = h.startsWith('p-') ? 'product/' + h.slice(2) : h.startsWith('shop-brand-') ? 'brand/' + h.slice(11) : h.startsWith('shop-') ? 'product-category/' + h.slice(5)
    : h.startsWith('guides-') ? 'guides/' + h.slice(7) : h.startsWith('services-') ? 'services/' + h.slice(9) : plain.includes(h) ? h : '';
  if (/^[a-z0-9/-]+$/.test(to)) location.replace(R + to + '/' + S);
}

/* cart */
let cart = {};
try { cart = JSON.parse(localStorage.getItem('hlb-cart')) || {}; } catch {}
const save = () => { try { localStorage.setItem('hlb-cart', JSON.stringify(cart)); } catch {} draw(); };
const total = () => Object.values(cart).reduce((a, i) => a + i.q * i.p, 0);
const lines = () => Object.values(cart).map(i => `${i.q} x ${i.n} = ${money(i.q * i.p)}`).join('\n');
function add(i, q = 1) { const k = i.n; cart[k] = cart[k] || {...i, q: 0}; cart[k].q = Math.min(999, cart[k].q + q); save(); }
/* checkout: no address needed for pickup, and Kumasi pickup only when every item can be picked up there */
function place() { const f = $('#checkout').elements, pick = f.how.value === 'k' || f.how.value === 'p'; $('[data-place]').hidden = pick; f.place.required = !pick; }
function kumasi(list) {
  const box = $('.how'); if (!box) return;
  const ok = list.every(([, i]) => box.dataset.kumasi.split(' ').includes(i.i)), b = $('[value=k]', box);
  b.disabled = !ok; if (!ok) b.checked = false; place();
  $('[data-k]', box).textContent = ok ? 'Indoor antenna and digital decoder only. Pay when you collect.' : 'Only for the indoor antenna and the digital decoder. Your cart has other items.';
}
function draw() {
  const list = Object.entries(cart), n = list.reduce((a, [, i]) => a + i.q, 0);
  $$('.count').forEach(c => { c.textContent = n; c.dataset.n = n; });
  for (const box of $$('[data-cart]')) {
    box.textContent = '';
    if (!n) { box.append(el('p', {style: 'padding:28px 0'}, 'Your cart is empty. Add a product and it will show here.')); continue; }
    for (const [k, i] of list) {
      const q = el('div', {className: 'qty'}, el('button', {type: 'button', 'aria-label': 'One less', onclick: () => { if (--i.q < 1) delete cart[k]; save(); }}, '−'), el('input', {value: i.q, readOnly: true, 'aria-label': 'Quantity'}), el('button', {type: 'button', 'aria-label': 'One more', onclick: () => { i.q++; save(); }}, '+'));
      box.append(el('div', {className: 'li'}, el('img', {src: asset('img/products/' + i.i + '-420.webp'), alt: '', width: 72, height: 72}), el('div', {}, el('b', {}, i.n), q),
        el('div', {}, el('span', {className: 'price'}, money(i.q * i.p)), el('br'), el('button', {type: 'button', className: 'rm', onclick: () => { delete cart[k]; save(); }}, 'Remove'))));
    }
  }
  kumasi(list);
  $$('[data-total]').forEach(t => t.textContent = money(total()));
  $$('[data-has]').forEach(t => t.hidden = !n); $$('[data-none]').forEach(t => t.hidden = !!n);
}

/* links to the old one-page site (#shop-lighting, #p-led-bulb-12w …) go to the matching new page */
if (!window.HLB && document.body.dataset.page === 'home') {
  const m = location.hash.match(/^#(?:(p|shop|guides|services)-)?([a-z0-9-]+)$/), [, k, n] = m || [];
  const svc = {'ac-installation': 'ac-installation', 'electrical-inspection': 'inspection', 'repairs-and-fixing': 'repairs'};
  const to = !m ? '' : k === 'p' ? (svc[n] ? `services/${svc[n]}/` : `product/${n}/`) : k === 'shop' ? `product-category/${n}/` : k ? `${k}/${n}/` : /^(shop|about|services|faq|contact|delivery-returns|brands|guides|checkout)$/.test(n) ? n + '/' : '';
  if (to) location.replace(document.documentElement.dataset.root + to + document.documentElement.dataset.suf);
}

/* drawers */
let back;
const open = id => { const d = $('#' + id); back = document.activeElement; d.classList.add('on'); $('.scrim').classList.add('on'); document.body.classList.add('lock'); $('.x', d).focus(); };
const close = () => { const d = $('.drawer.on'); if (!d) return; d.classList.remove('on'); $('.scrim').classList.remove('on'); document.body.classList.remove('lock'); back && back.focus(); };
addEventListener('keydown', e => {
  if (e.key === 'Escape') { close(); hideSug(); shutNav(); }
  const d = $('.drawer.on');
  if (e.key === 'Tab' && d) { const f = $$('a[href],button', d).filter(x => x.offsetParent); if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); } else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); } }
});

/* top menu */
const nav = $('.nav'), shutNav = () => $$('.ni.open').forEach(n => { n.classList.remove('open'); $('.nb', n).setAttribute('aria-expanded', 'false'); });
nav.addEventListener('click', e => { const b = e.target.closest('.nb'); if (!b) return; const n = b.parentNode, on = !n.classList.contains('open'); shutNav(); n.classList.toggle('open', on); b.setAttribute('aria-expanded', on); });
document.addEventListener('click', e => { if (!e.target.closest('.nav')) shutNav(); });
nav.addEventListener('focusout', e => { if (e.relatedTarget && !nav.contains(e.relatedTarget)) shutNav(); });
const showCur = () => { const c = $('.nl[aria-current]', nav); if (c) nav.scrollLeft = c.offsetLeft - 120; };
showCur();
let tt;
const toast = m => { $('.toast span').textContent = m; $('.toast').classList.add('on'); clearTimeout(tt); tt = setTimeout(() => $('.toast').classList.remove('on'), 3200); };
document.addEventListener('click', e => {
  const o = e.target.closest('[data-open]'), a = e.target.closest('[data-add]');
  if (o) { open(o.dataset.open); $('.toast').classList.remove('on'); }
  if (e.target.closest('[data-close]')) close();
  if (a) { add(JSON.parse(a.dataset.add)); toast('Added to cart'); a.classList.add('done'); setTimeout(() => a.classList.remove('done'), 1400); }
  if (!e.target.closest('.search')) hideSug();
});

/* search suggestions */
const inp = $('#s'), sug = $('.sugg'); let all;
const load = () => X.products ? Promise.resolve(X.products) : fetch(R + 'products.json').then(r => r.json()).catch(() => []);
const hideSug = () => { sug.hidden = true; };
/* words people type and the words we use for the same thing */
const SAME = {aerial: ['antenna'], ac: ['air conditioner'], aircon: ['air conditioner'], conditioner: ['air conditioner'], tv: ['television'], television: ['tv'], dumsor: ['rechargeable', 'solar', 'inverter', 'power bank', 'battery'], socket: ['outlet'], plug: ['plug top'], fridge: ['refrigerator'], freezer: ['fridge'], wire: ['cable'], light: ['bulb', 'lamp'], lamp: ['light', 'bulb'], torch: ['battery powered lamp'], extention: ['extension'], powerbank: ['power bank'], cooker: ['stove', 'burner'], stove: ['burner'], lpg: ['gas'], switchboard: ['main switch'], db: ['main switch'], mcb: ['breaker'], heater: ['water heater']};
const has = (t, w) => w.length < 3 ? new RegExp('(^|[^a-z0-9])' + w.replace(/[^a-z0-9]/g, '') + '($|[^a-z])').test(t) : t.includes(w) || (w.length > 3 && t.includes(w.replace(/s$/, '')));
const match = (t, q) => q.split(/\s+/).every(w => has(t, w) || (SAME[w] || SAME[w.replace(/s$/, '')] || []).some(x => t.includes(x)));
const ideas = () => {
  sug.textContent = ''; const box = el('div', {className: 'ideas'}, el('span', {}, 'Try'));
  for (const w of ['LED bulb', 'Ceiling fan', 'Indoor antenna', 'Cable', 'Kettle', 'Solar']) box.append(el('button', {type: 'button', onclick: ev => { ev.stopPropagation(); inp.value = w; inp.focus(); inp.dispatchEvent(new Event('input')); }}, w));
  sug.append(box); sug.hidden = false;
};
inp.addEventListener('focus', () => { all ||= load(); if (!inp.value.trim()) ideas(); });
inp.addEventListener('input', async () => {
  const q = inp.value.trim().toLowerCase(); if (!q) return ideas(); if (q.length < 2) return hideSug();
  const hit = (await (all ||= load())).filter(p => match(p.t, q)), l = hit.sort((a, b) => b.n.toLowerCase().includes(q) - a.n.toLowerCase().includes(q)).slice(0, 6);
  if (inp.value.trim().toLowerCase() !== q) return;
  sug.textContent = '';
  for (const p of l) sug.append(el('a', {href: url('product/' + p.s + '/')}, el('img', {src: asset('img/products/' + p.i + '-420.webp'), alt: '', width: 48, height: 48}), el('span', {}, p.n), el('b', {}, p.p || 'Ask price')));
  if (hit.length > 6) sug.append(el('button', {className: 'allhits'}, `See all ${hit.length} results`));
  if (!l.length) sug.append(el('p', {}, 'No match yet. Try another word, or ask us on WhatsApp.'));
  sug.hidden = false;
});

/* parts that depend on the page */
function init() {
/* hero light switch */
const sw = $('.switch');
if (sw) sw.onclick = () => { const on = sw.getAttribute('aria-pressed') !== 'true'; sw.setAttribute('aria-pressed', on); sw.closest('.slide').classList.toggle('off', !on); $('b', sw).textContent = on ? 'Lights on' : 'Lights off'; };

/* hero slider */
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, hero = $('.hero');
if (hero) {
  const sl = $$('.slide', hero), tb = $$('[data-go]', hero), T = 7000;
  let at = 0, t = 0, last = performance.now(), stop = calm, hold = false, x0 = null;
  const go = n => { at = (n + sl.length) % sl.length; t = 0;
    sl.forEach((e, i) => { e.classList.toggle('on', i === at); e.inert = i !== at; if (i === (at + 1) % sl.length || i === at) $('img', e).loading = 'eager'; });
    tb.forEach((e, i) => { i === at ? e.setAttribute('aria-current', 'true') : e.removeAttribute('aria-current'); e.style.setProperty('--p', stop ? 1 : 0); }); };
  const pick = n => { stop = true; go(n); };
  const tick = now => { if (!hero.isConnected || stop) return; const d = Math.min(now - last, 100); last = now;
    if (!hold && !document.hidden && scrollY < hero.offsetHeight) { t += d; tb[at].style.setProperty('--p', Math.min(1, t / T)); if (t >= T) go(at + 1); }
    requestAnimationFrame(tick); };
  tb.forEach((e, i) => e.onclick = () => pick(i));
  hero.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) hold = true; });
  hero.addEventListener('focusout', () => { hold = false; });
  hero.addEventListener('pointerdown', e => { x0 = [e.clientX, e.clientY]; });
  hero.addEventListener('pointerup', e => { if (!x0) return; const dx = e.clientX - x0[0], dy = e.clientY - x0[1]; x0 = null; if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) pick(at + (dx < 0 ? 1 : -1)); });
  hero.addEventListener('dragstart', e => e.preventDefault());
  go(0); requestAnimationFrame(tick);
}

/* product sliders: drag, swipe, and a gentle move by themselves */
$$('.track, .trio, .kt').forEach(k => {
  let x = null, from = 0, moved = false, rest = calm;
  const end = () => { if (x === null) return; x = null; k.classList.remove('drag'); };
  k.addEventListener('pointerdown', e => { rest = true; if (e.pointerType === 'mouse' && e.button === 0) { x = e.clientX; from = k.scrollLeft; moved = false; } });
  addEventListener('pointermove', e => { if (x === null) return; if (Math.abs(e.clientX - x) > 6) { moved = true; k.classList.add('drag'); } if (moved) k.scrollLeft = from - (e.clientX - x); });
  addEventListener('pointerup', end);
  k.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  k.addEventListener('dragstart', e => e.preventDefault());
  k.addEventListener('wheel', () => { rest = true; }, {passive: true});
  k.addEventListener('focusin', () => { rest = true; });
  const gap = () => { const x = k.children[0].offsetLeft; return ([...k.children].find(c => c.offsetLeft > x) || k.children[1]).offsetLeft - x; };
  const turn = d => { rest = true; const g = gap(), n = Math.max(1, Math.floor((k.clientWidth - 20) / g)), end = k.scrollWidth - k.clientWidth, at = k.scrollLeft;
    k.scrollTo({left: d > 0 ? (at > end - 8 ? 0 : Math.min(end, at + n * g)) : (at < 8 ? end : Math.max(0, at - n * g)), behavior: calm ? 'auto' : 'smooth'}); };
  const box = k.closest('.rail'); if (k.matches('.kt')) rest = true;
  $('.prev', box).onclick = () => turn(-1); $('.next', box).onclick = () => turn(1);
  const id = setInterval(() => {
    if (!k.isConnected || rest || k.scrollWidth <= k.clientWidth + 8) return clearInterval(id);
    const b = k.getBoundingClientRect(); if (k.matches(':hover') || document.hidden || b.top > innerHeight * .8 || b.bottom < 80) return;
    k.scrollTo({left: k.scrollLeft > k.scrollWidth - k.clientWidth - 8 ? 0 : k.scrollLeft + gap(), behavior: 'smooth'});
  }, 3800);
});

/* shop: search words, sort, price */
const grid = $('#list');
if (grid) {
  const cards = $$('.card', grid), q = (X.q || new URLSearchParams(location.search).get('q') || '').trim().toLowerCase(), sort = $('#sort'), pr = $('#pr'), out = $('#n'), none = $('#none'), br = $('#br');
  if (q) { inp.value = q; $('h1').textContent = `Results for “${q}”`; }
  const go = () => {
    let n = 0; const [lo, hi] = pr.value ? pr.value.split('-').map(Number) : [-1, 1e9];
    const s = [...cards];
    if (sort.value) s.sort((a, b) => { const x = +a.dataset.p, y = +b.dataset.p; if (sort.value === 'name') return a.dataset.t.localeCompare(b.dataset.t); if (x < 0 || y < 0) return y - x ? (x < 0) - (y < 0) : 0; return sort.value === 'up' ? x - y : y - x; });
    for (const c of s) { const p = +c.dataset.p, ok = (!q || match(c.dataset.t, q)) && (!pr.value || (p >= lo && p < hi)) && (!br || !br.value || c.dataset.b === br.value); c.hidden = !ok; n += ok; if (sort.value || grid.sorted) grid.append(c); }
    grid.sorted = !!sort.value; out.textContent = n + (n === 1 ? ' product' : ' products'); none.hidden = n > 0;
  };
  sort.onchange = pr.onchange = go; if (br) br.onchange = go; go();
}

/* brands slide by themselves; hover, focus or touch holds them, and they can be dragged */
const belt = $('.belt');
if (belt) {
  let pos = 0, last = 0, hold = 0, x = null, from = 0, moved = false;
  const half = () => belt.firstElementChild.offsetWidth, wrap = () => { const h = half(); if (pos >= h) pos -= h; if (pos < 0) pos += h; };
  const step = now => { if (!belt.isConnected) return; const d = Math.min(now - last, 60); last = now;
    if (x === null && now > hold && !belt.matches(':hover') && !belt.contains(document.activeElement) && !document.hidden) { if (Math.abs(belt.scrollLeft - pos) > 2) pos = belt.scrollLeft; pos += d * .045; wrap(); belt.scrollLeft = pos; } else pos = belt.scrollLeft;
    requestAnimationFrame(step); };
  belt.addEventListener('pointerdown', e => { moved = false; if (e.pointerType === 'mouse' && e.button === 0) { x = e.clientX; from = belt.scrollLeft; } else hold = performance.now() + 4000; });
  addEventListener('pointermove', e => { if (x === null) return; if (Math.abs(e.clientX - x) > 6) { moved = true; belt.classList.add('drag'); } if (moved) { pos = from - (e.clientX - x); const h = half(); if (pos < 0) { pos += h; from += h; } if (pos >= h) { pos -= h; from -= h; } belt.scrollLeft = pos; } });
  addEventListener('pointerup', () => { x = null; belt.classList.remove('drag'); });
  belt.addEventListener('touchmove', () => { hold = performance.now() + 2500; }, {passive: true});
  belt.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  belt.addEventListener('dragstart', e => e.preventDefault());
  if (!calm) requestAnimationFrame(step);
}

/* shelves */
const tl = $('.tabl');
if (tl) {
  const tabs = $$('[role=tab]', tl), pickTab = t => tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; $('#' + x.getAttribute('aria-controls')).hidden = !on; });
  tabs.forEach((t, i) => { t.onclick = () => pickTab(t); t.onkeydown = e => { const d = {ArrowRight: 1, ArrowLeft: -1}[e.key]; if (d) { const n = tabs[(i + d + tabs.length) % tabs.length]; pickTab(n); n.focus(); } }; });
}

/* recently viewed */
document.body.classList.remove('sticky');
let seen = []; try { seen = JSON.parse(localStorage.getItem('hlb-seen')) || []; } catch {}
const me = $('[data-seen]'), now = me && JSON.parse(me.dataset.seen), old = seen.filter(x => !now || x.s !== now.s).slice(0, 6), rc = $('[data-recent]');
if (now) try { localStorage.setItem('hlb-seen', JSON.stringify([now, ...old])); } catch {}
if (rc && old.length) { $('ul', rc).append(...old.map(x => el('li', {}, el('a', {href: url('product/' + x.s + '/')}, el('img', {src: asset('img/products/' + x.i + '-420.webp'), alt: '', width: 84, height: 84}), el('span', {}, x.n, el('b', {}, x.p)))))); rc.hidden = false; }

/* antenna on the about page */
const tn = $('#turn');
if (tn) { const bl = $$('.blocks rect'), rod = $('.rod'), sig = $('#sig'), best = 72;
  const turn = () => { const v = +tn.value, q = Math.max(0, 1 - Math.max(0, Math.abs(v - best) - 7) / 55); rod.style.transform = `rotate(${(v - 60) * .4}deg)`; bl.forEach(x => { x.style.opacity = +x.dataset.k > q ? 1 : 0; }); sig.textContent = q > .97 ? 'Clear picture. That is the spot.' : q > .25 ? 'Breaking up. Keep turning.' : 'No signal yet.'; sig.dataset.ok = q > .97; };
  tn.oninput = turn; turn(); }

/* bigger photo */
const zm = $('.zoom');
if (zm) zm.onclick = () => { const im = $('img', zm), d = el('dialog', {className: 'big'}, el('img', {src: window.HLB ? im.src : im.src.replace('-420.webp', '.webp'), alt: im.alt}), el('button', {type: 'button', className: 'btn white'}, 'Close')); d.onclick = () => d.close(); d.onclose = () => d.remove(); document.body.append(d); d.showModal(); };

/* product page */
const buy = $('#buy');
if (buy) {
  const item = JSON.parse(buy.dataset.item), qty = $('input[name=q]', buy), price = $('#price');
  const pick = new URLSearchParams(location.search).get('v'); if (pick) $$('input[name=v]', buy).forEach(x => { if (x.value.toLowerCase() === pick.toLowerCase()) x.checked = true; });
  const cur = () => { const v = $('input[name=v]:checked', buy); return v ? {n: `${item.n} ${v.value}`, p: +v.dataset.p, i: item.i} : item; };
  buy.addEventListener('change', () => { price.textContent = money(cur().p); label(); });
  if (pick) price.textContent = money(cur().p);
  const label = () => { $('[data-price]').textContent = money(cur().p); $('.stick b').textContent = cur().n; }; label();
  const st = $('.stick'); new IntersectionObserver(([x]) => { if (!st.isConnected) return; st.hidden = x.isIntersecting; document.body.classList.toggle('sticky', !st.hidden); }, {rootMargin: '-60px 0px 99999px 0px'}).observe($('.buy', buy));
  $('[data-stick]').onclick = () => $('[name=add]', buy).click();
  buy.addEventListener('click', e => { const b = e.target.closest('[data-step]'); if (b) qty.value = Math.max(1, Math.min(999, (parseInt(qty.value) || 1) + +b.dataset.step)); });
  buy.addEventListener('submit', e => { e.preventDefault(); const q = Math.max(1, parseInt(qty.value) || 1); add(cur(), q); if (e.submitter && e.submitter.name === 'now') location.href = url('checkout/'); else toast('Added to cart'); });
}

/* forms open WhatsApp with the message filled in */
const co = $('#checkout'), HOW = {a: ['Delivery inside Accra', 'Pay on delivery'], o: ['Delivery outside Accra', 'Pay before delivery'], k: ['Pick up in Kumasi (Oduom)', 'Pay when I collect'], p: ['Pick up in Accra', 'Pay when I collect']};
if (co) co.addEventListener('change', e => { if (e.target.name === 'how') place(); });
if (co) co.addEventListener('submit', e => { e.preventDefault(); if (!Object.keys(cart).length) return; const f = co.elements;
  send(`Order for HLB Plux\n${lines()}\nTotal: ${money(total())}\nName: ${f.who.value}\nPhone: ${f.phone.value}\nHow: ${HOW[f.how.value][0]}\nPayment: ${HOW[f.how.value][1]}${'kp'.includes(f.how.value) ? '' : '\nLocation: ' + f.place.value}${f.note.value ? '\nNote: ' + f.note.value : ''}`); });
const cf = $('#contact-form');
if (cf) cf.addEventListener('submit', e => { e.preventDefault(); const f = cf.elements; send(`Hello HLB Plux, my name is ${f.who.value} (${f.reach.value}). ${f.msg.value}`); });
draw();
}
addEventListener('storage', e => { if (e.key === 'hlb-cart') { try { cart = JSON.parse(e.newValue) || {}; } catch {} draw(); } });
init();
X.init = init; X.close = () => { close(); shutNav(); showCur(); };
})();
/* phones have no mouse: light the product up while a finger is on it */
{let hit;const off=()=>{const h=hit;hit=null;if(h)setTimeout(()=>h.classList.remove('hit'),350)};
document.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;const c=e.target.closest('.card,.trio a,.recent a');if(c){hit=c;c.classList.add('hit')}});
document.addEventListener('pointerup',off);document.addEventListener('pointercancel',()=>{if(hit)hit.classList.remove('hit');hit=null});
addEventListener('pageshow',()=>document.querySelectorAll('.hit').forEach(x=>x.classList.remove('hit')))}

/* press play: the TikTok player opens in place. In the preview file it opens on TikTok */
document.addEventListener('click',e=>{const a=e.target.closest('a.vid');if(!a||e.ctrlKey||e.metaKey||document.querySelector('.pvb'))return;e.preventDefault();
const d=document.createElement('div');d.className='vid';const f=document.createElement('iframe');f.src='https://www.tiktok.com/player/v1/'+a.dataset.v+'?autoplay=1&rel=0&description=0&music_info=0';f.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';f.allowFullscreen=true;f.title=a.getAttribute('aria-label').replace('Play video: ','');d.append(f);a.replaceWith(d)});
