// Deal Beacon views — every function renders one part of the site from the
// deals in data.js. No network calls: everything shown comes from our files.

import { CATEGORIES, CHECKED_AT, CHECKED_NOTE, DEALS, STORES } from './data.js';

export function money(n) {
  return '$' + n.toFixed(2).replace(/\.00$/, '');
}

// Savings read cleaner rounded to whole dollars: $228, not $228.01.
export function saveMoney(n) {
  return '$' + Math.round(n).toLocaleString('en-US');
}

export function discountOf(deal) {
  return Math.round((1 - deal.sale / deal.usual) * 100);
}

export function verdictClass(verdict) {
  return {
    'New low': 'newlow',
    'Huge cut': 'hugecut',
    Strong: 'strong',
    Fair: 'fair',
    Routine: 'routine',
  }[verdict] || 'fair';
}

export function escapeHtml(s) {
  return String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function statsBar(deals) {
  const totalSaved = deals.reduce((sum, d) => sum + (d.usual - d.sale), 0);
  const avgOff = Math.round(
    deals.reduce((sum, d) => sum + discountOf(d), 0) / deals.length,
  );
  const best = deals.reduce((a, b) => (discountOf(b) > discountOf(a) ? b : a));
  return `<section class="stats" aria-label="Deal summary">
    <div class="stat"><b>${deals.length}</b><span>verified deals</span></div>
    <div class="stat"><b>${avgOff}%</b><span>average discount</span></div>
    <div class="stat"><b>$${Math.round(totalSaved).toLocaleString('en-US')}</b><span>total savings if you bought one of each</span></div>
    <div class="stat hot"><b>${discountOf(best)}% off</b><span>best deal: ${escapeHtml(best.product)}</span></div>
  </section>`;
}

export function controlsBar(state) {
  const cats = ['All', ...CATEGORIES];
  const stores = ['All stores', ...STORES];
  const mins = [
    ['0', 'Any discount'],
    ['25', '25% off or more'],
    ['40', '40% off or more'],
    ['50', '50% off or more'],
  ];
  const sorts = [
    ['discount', 'Biggest discount first'],
    ['saving', 'Biggest saving ($) first'],
    ['price', 'Lowest price first'],
    ['price-desc', 'Highest price first'],
  ];
  return `<section class="controls" aria-label="Search and filters">
    <div class="search-row">
      <input type="search" id="q" placeholder="Search deals — try &quot;headphones&quot;, &quot;OLED&quot;, &quot;MacBook&quot;…" value="${escapeHtml(state.q)}" aria-label="Search deals">
      <select id="store" aria-label="Filter by store">
        ${stores.map((s) => `<option${s === state.store ? ' selected' : ''}>${s}</option>`).join('')}
      </select>
      <select id="min" aria-label="Filter by minimum discount">
        ${mins.map(([v, label]) => `<option value="${v}"${String(state.min) === v ? ' selected' : ''}>${label}</option>`).join('')}
      </select>
      <select id="sort" aria-label="Sort deals">
        ${sorts.map(([v, label]) => `<option value="${v}"${state.sort === v ? ' selected' : ''}>${label}</option>`).join('')}
      </select>
    </div>
    <div class="chips" role="group" aria-label="Filter by category">
      ${cats.map((c) => `<button class="chip" data-cat="${escapeHtml(c)}" aria-pressed="${state.category === c}">${escapeHtml(c)}</button>`).join('')}
    </div>
    <p class="result-line" id="result-line"></p>
  </section>`;
}

export function dealCard(deal) {
  const off = discountOf(deal);
  return `<a class="card" href="#/deal/${deal.id}">
    <div class="card-top"><span class="store">${escapeHtml(deal.store)}</span><span class="cat">${escapeHtml(deal.category)}</span></div>
    <h2>${escapeHtml(deal.product)}</h2>
    <div class="prices"><span class="sale">${money(deal.sale)}</span><span class="usual">${money(deal.usual)}</span><span class="off">-${off}%</span></div>
    <div class="save">You save ${saveMoney(deal.usual - deal.sale)}</div>
    <div class="verdict ${verdictClass(deal.verdict)}">&#10003; ${escapeHtml(deal.verdict)} — is it really a deal?</div>
    <p class="why">${escapeHtml(deal.why)}</p>
    <p class="meta">Price checked ${CHECKED_AT} &middot; Source: ${escapeHtml(deal.source)}</p>
    <span class="card-cta">See the deal &rarr;</span>
  </a>`;
}

export function dealGrid(deals, total) {
  if (!deals.length) {
    return `<div class="empty"><strong>No deals match.</strong><br>Try a different search word, store or discount — or clear the filters.</div>`;
  }
  return `<section class="grid" aria-label="Deals">${deals.map(dealCard).join('')}</section>`;
}

export function dealDetail(deal) {
  const off = discountOf(deal);
  const siblings = DEALS.filter(
    (d) => d.category === deal.category && d.id !== deal.id,
  ).slice(0, 3);
  return `<a class="back" href="#/">&larr; All ${DEALS.length} deals</a>
  <article class="detail">
    <div class="card-top"><span class="store">${escapeHtml(deal.store)}</span><span class="cat">${escapeHtml(deal.category)}</span></div>
    <h2>${escapeHtml(deal.product)}</h2>
    <div class="prices"><span class="sale">${money(deal.sale)}</span><span class="usual">${money(deal.usual)}</span><span class="off">-${off}%</span></div>
    <div class="save">You save ${saveMoney(deal.usual - deal.sale)} off the usual price of ${money(deal.usual)}</div>
    <div class="verdict ${verdictClass(deal.verdict)}">&#10003; Verdict: ${escapeHtml(deal.verdict)}</div>
    <p class="why">${escapeHtml(deal.why)}</p>
    <table class="facts">
      <tr><th>Store</th><td>${escapeHtml(deal.store)}</td></tr>
      <tr><th>Sale price</th><td>${money(deal.sale)}</td></tr>
      <tr><th>Usual price</th><td>${money(deal.usual)} (list price)</td></tr>
      <tr><th>Discount</th><td>${off}% — ${saveMoney(deal.usual - deal.sale)} saved</td></tr>
      <tr><th>Price checked</th><td>${CHECKED_AT}</td></tr>
      <tr><th>Source</th><td>${escapeHtml(deal.source)}</td></tr>
    </table>
    <a class="buy" href="${escapeHtml(deal.link)}" target="_blank" rel="noopener">View at ${escapeHtml(deal.store)} &nearr;</a>
    <p class="note">${escapeHtml(CHECKED_NOTE)}</p>
    ${siblings.length ? `<div class="compare"><h3>More in ${escapeHtml(deal.category)}</h3><ul>
      ${siblings.map((s) => `<li><a href="#/deal/${s.id}">${escapeHtml(s.product)}</a> — ${money(s.sale)} at ${escapeHtml(s.store)} (-${discountOf(s)}%)</li>`).join('')}
    </ul></div>` : ''}
  </article>`;
}

export function checkedLine() {
  return `Prices checked ${CHECKED_AT} · ${DEALS.length} deals across ${STORES.length} stores`;
}
