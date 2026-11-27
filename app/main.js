// Deal Beacon app — router, search, filters and sorting. Runs entirely in
// the browser from the deals in data.js; it fetches nothing.

import { CATEGORIES, DEALS } from './data.js';
import {
  checkedLine,
  controlsBar,
  dealDetail,
  dealGrid,
  discountOf,
  statsBar,
} from './views.js';

const view = document.getElementById('view');
document.getElementById('checked-line').textContent = checkedLine();

const DEFAULT_STATE = {
  q: '',
  category: 'All',
  store: 'All stores',
  min: 0,
  sort: 'discount',
};

function readHash() {
  const raw = location.hash.replace(/^#\/?/, '');
  const [path, query] = raw.split('?');
  const params = new URLSearchParams(query || '');
  const state = { ...DEFAULT_STATE };
  if (params.get('q')) state.q = params.get('q');
  if (params.get('category') && ['All', ...CATEGORIES].includes(params.get('category'))) {
    state.category = params.get('category');
  }
  if (params.get('store')) state.store = params.get('store');
  if (params.get('min')) state.min = Number(params.get('min')) || 0;
  if (params.get('sort')) state.sort = params.get('sort');
  return { path, state };
}

function applyFilters(state) {
  const q = state.q.trim().toLowerCase();
  let list = DEALS.filter((d) => {
    if (state.category !== 'All' && d.category !== state.category) return false;
    if (state.store !== 'All stores' && d.store !== state.store) return false;
    if (discountOf(d) < state.min) return false;
    if (q) {
      const hay = `${d.product} ${d.store} ${d.category} ${d.verdict}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  const by = {
    discount: (a, b) => discountOf(b) - discountOf(a),
    saving: (a, b) => b.usual - b.sale - (a.usual - a.sale),
    price: (a, b) => a.sale - b.sale,
    'price-desc': (a, b) => b.sale - a.sale,
  };
  list = [...list].sort(by[state.sort] || by.discount);
  return list;
}

function renderHome(state) {
  const list = applyFilters(state);
  view.innerHTML =
    statsBar(DEALS) + controlsBar(state) + dealGrid(list, DEALS.length);
  const line = document.getElementById('result-line');
  const bits = [`Showing <b>${list.length}</b> of ${DEALS.length} deals`];
  if (state.category !== 'All') bits.push(`in <b>${state.category}</b>`);
  if (state.store !== 'All stores') bits.push(`at <b>${state.store}</b>`);
  if (state.min > 0) bits.push(`<b>${state.min}% off</b> or more`);
  if (state.q.trim()) bits.push(`matching &ldquo;${state.q.trim()}&rdquo;`);
  line.innerHTML = bits.join(' &middot; ') + '.';
  bindControls(state);
}

function renderDeal(id) {
  const deal = DEALS.find((d) => d.id === id);
  view.innerHTML = deal
    ? dealDetail(deal)
    : `<p><a href="#/">&larr; All deals</a></p><div class="empty"><strong>Deal not found.</strong><br>It may have sold out — back to the full list.</div>`;
  window.scrollTo(0, 0);
}

function bindControls(state) {
  const q = document.getElementById('q');
  const store = document.getElementById('store');
  const min = document.getElementById('min');
  const sort = document.getElementById('sort');
  q.addEventListener('input', () => {
    state.q = q.value;
    renderHome(state);
    const again = document.getElementById('q');
    again.focus();
    again.setSelectionRange(again.value.length, again.value.length);
  });
  store.addEventListener('change', () => {
    state.store = store.value;
    renderHome(state);
  });
  min.addEventListener('change', () => {
    state.min = Number(min.value);
    renderHome(state);
  });
  sort.addEventListener('change', () => {
    state.sort = sort.value;
    renderHome(state);
  });
  view.querySelectorAll('.chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      state.category = chip.dataset.cat;
      renderHome(state);
    });
  });
}

function route() {
  const { path, state } = readHash();
  if (path.startsWith('deal/')) renderDeal(path.slice(5));
  else renderHome(state);
}

window.addEventListener('hashchange', route);
route();
