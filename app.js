(() => {
  'use strict';
  const $ = (selector) => document.querySelector(selector);
  const products = window.HemKartStore.products;
  const byId = new Map(products.map(p => [p.id, p]));
  const money = n => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(n);
  const priceMarkup = (p, quantity = 1) => `<span class="sale-price"><span class="sr-only">Sale price </span>${money(p.price * quantity)}</span> <del class="original-price"><span class="sr-only">Original price </span>${money(p.originalPrice * quantity)}</del>`;
  const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function read(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } }
  function save(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Storage can be unavailable in private browsing. */ } }
  let storedCart = read('hemkart-cart', {});
  let cart = {};
  if (storedCart && typeof storedCart === 'object' && !Array.isArray(storedCart)) {
    Object.entries(storedCart).forEach(([id, qty]) => { if (byId.has(Number(id)) && Number.isInteger(qty) && qty > 0) cart[id] = Math.min(99, qty); });
  }
  const storedSaved = read('hemkart-saved', []);
  let saved = new Set(Array.isArray(storedSaved) ? storedSaved.filter(id => byId.has(id)) : []);
  const state = { category: 'All finds', search: '', sort: 'featured', max: 'all', favourites: false, limit: 12 };
  const featuredIds = [101, 90, 47, 6, 106, 45, 83, 188, 100, 46, 5, 51];
  const featured = [...products].sort((a, b) => {
    const ai = featuredIds.indexOf(a.id), bi = featuredIds.indexOf(b.id);
    return (ai < 0 ? 999 : ai) - (bi < 0 ? 999 : bi);
  });
  let toastTimer;
  function toast(message) { $('#toast').textContent = message; $('#toast').classList.add('visible'); clearTimeout(toastTimer); toastTimer = setTimeout(() => $('#toast').classList.remove('visible'), 2800); }
  function openDialog(id) { const d = document.getElementById(id); if (!d.open) d.showModal(); }
  function count() { return Object.values(cart).reduce((n, q) => n + q, 0); }
  function subtotal() { return Object.entries(cart).reduce((n, [id, q]) => n + byId.get(Number(id)).price * q, 0); }
  function originalSubtotal() { return Object.entries(cart).reduce((n, [id, q]) => n + byId.get(Number(id)).originalPrice * q, 0); }
  function savings() { return originalSubtotal() - subtotal(); }
  function shipping() { return subtotal() >= 2999 || !count() ? 0 : 99; }
  function updateAddButtons() {
    document.querySelectorAll('[data-add]').forEach(button => {
      const id = Number(button.dataset.add);
      const added = (cart[id] || 0) > 0;
      button.classList.toggle('is-added', added);
      button.innerHTML = added ? '<span aria-hidden="true">✓</span> Added' : 'Add to cart <span aria-hidden="true">+</span>';
      button.setAttribute('aria-label', added ? `${byId.get(id).name} is in your cart. Add another` : `Add ${byId.get(id).name} to cart`);
    });
  }
  function persistCart() { save('hemkart-cart', cart); renderCart(); updateAddButtons(); }
  function add(id) { if (!byId.has(id)) return; if ((cart[id] || 0) >= 99) { toast('You can add up to 99 of each find.'); return; } cart[id] = (cart[id] || 0) + 1; persistCart(); toast('✓ Added to your cart.'); }
  function toggleSaved(id) {
    if (!byId.has(id)) return;
    if (saved.has(id)) saved.delete(id); else saved.add(id);
    save('hemkart-saved', [...saved]); renderProducts(); updateSaved();
    const detailSave = $('[data-detail-save]');
    if (detailSave && Number(detailSave.dataset.detailSave) === id) { detailSave.textContent = saved.has(id) ? 'Remove from favourites' : 'Save for later ♡'; detailSave.setAttribute('aria-pressed', String(saved.has(id))); }
  }
  function updateSaved() { $('#saved-count').textContent = saved.size; $('#saved-count').hidden = !saved.size; $('#saved-toggle').setAttribute('aria-pressed', String(state.favourites)); }
  const categories = ['All finds', 'Electronics', 'Fashion', 'Home & Living', 'Beauty', 'Fitness', 'Essentials'];
  function renderCategories() { document.querySelectorAll('.category-shortcuts [data-category]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.category===state.category))); $('#categories').innerHTML = categories.map(c => `<button class="category ${state.category === c ? 'selected' : ''}" data-category="${escape(c)}" aria-pressed="${state.category === c}">${escape(c)}${c === 'All finds' ? '<small>100</small>' : ''}</button>`).join(''); }
  function filteredProducts() {
    let list = featured.filter(p => (state.category === 'All finds' || p.category === state.category) && (!state.favourites || saved.has(p.id)) && (state.max === 'all' || p.price < Number(state.max)) && `${p.name} ${p.category} ${p.description}`.toLowerCase().includes(state.search));
    if (state.sort === 'price-low') list.sort((a, b) => a.price - b.price);
    if (state.sort === 'price-high') list.sort((a, b) => b.price - a.price);
    if (state.sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name));
    if (state.sort === 'new') list.sort((a, b) => b.id - a.id);
    return list;
  }
  function renderProducts() {
    const list = filteredProducts();
    $('#product-grid').innerHTML = list.slice(0, state.limit).map(p => {

      return `<article class="product-card"><div class="product-image"><button class="image-button" data-detail="${p.id}" aria-label="View actual product photos of ${escape(p.name)}"><img src="${p.image}" alt="${escape(p.name)}" loading="lazy" width="280" height="260"></button><span class="product-tag orange">25% OFF</span><span class="product-photo-count">${p.spinVerified && p.spinFrames.length >= 12 ? '360° view' : p.photos.length > 1 ? p.photos.length+' product photos' : 'Product photo'}</span><button class="save-button ${saved.has(p.id) ? 'saved' : ''}" data-save="${p.id}" aria-label="${saved.has(p.id) ? 'Unsave' : 'Save'} ${escape(p.name)}" aria-pressed="${saved.has(p.id)}"><svg><use href="#i-heart"/></svg></button></div><div class="product-meta"><span>${escape(p.category)}</span><span>NO. ${String(products.indexOf(p) + 1).padStart(3, '0')}</span></div><h3 title="${escape(p.name)}"><button data-detail="${p.id}">${escape(p.name)}</button></h3><div class="product-bottom"><span class="product-price">${priceMarkup(p)}</span><button class="add-button" data-add="${p.id}" aria-label="Add ${escape(p.name)} to cart">Add to cart <span>+</span></button></div></article>`;
    }).join('');
    $('#results-count').textContent = `${list.length} ${list.length === 1 ? 'good find' : 'good finds'}${state.favourites ? ' in your favourites' : ' to make your own'}`;
    $('#page-status').textContent = list.length ? `You’ve discovered ${Math.min(state.limit, list.length)} of ${list.length} finds` : '';
    $('#load-more').hidden = state.limit >= list.length;
    $('#empty-state').hidden = !!list.length;
    $('#filter-dot').hidden = state.max === 'all' && !state.favourites;
    $('#saved-filter').checked = state.favourites;
    $('#price-filter').value = state.max;
    $('#sort').value = state.sort;
    updateSaved();
    updateAddButtons();
    document.dispatchEvent(new CustomEvent('hemkart:products'));
  }
  function reset() { Object.assign(state, { category: 'All finds', search: '', sort: 'featured', max: 'all', favourites: false, limit: 12 }); $('#search').value = ''; renderCategories(); renderProducts(); }
  function showDetail(id) {
    const p = byId.get(id); if (!p) return;
    $('#product-detail').innerHTML = `<div class="detail-layout"><div class="real-product-viewer" data-real-product="${p.id}"></div><div class="detail-copy"><span class="eyebrow">${escape(p.category)}</span><h2>${escape(p.name)}</h2><span class="product-price">${priceMarkup(p)}</span><p>${escape(p.description)}</p><button class="primary-button" data-add="${p.id}">Add to cart <span>+</span></button><button class="text-button" data-detail-save="${p.id}" aria-pressed="${saved.has(p.id)}">${saved.has(p.id) ? 'Remove from favourites' : 'Save for later ♡'}</button><p class="detail-note">A curated demo product. Prices and availability are illustrative.</p></div></div>`;
    updateAddButtons();
    openDialog('product-dialog');
    document.dispatchEvent(new CustomEvent('hemkart:detail'));
  }
  function renderCart() {
    $('#cart-count').textContent = count(); $('#drawer-count').textContent = `(${count()})`;
    if (!count()) {
      $('#cart-items').innerHTML = '<div class="cart-empty"><svg><use href="#i-bag"/></svg><h3>A little room for good things.</h3><p>Your bag is empty. Let’s find something<br>that makes your everyday a little better.</p><button class="primary-button" data-close="cart-dialog">Explore the finds ↗</button></div>';
      $('#cart-summary').innerHTML = ''; return;
    }
    $('#cart-items').innerHTML = Object.entries(cart).map(([id, qty]) => { const p = byId.get(Number(id)); return `<div class="cart-line"><img src="${p.image}" alt="${escape(p.name)}"><div class="cart-line-info"><h3>${escape(p.name)}</h3><div class="product-price">${priceMarkup(p, qty)}</div><div class="cart-line-actions"><div class="quantity"><button data-qty="${id}" data-delta="-1" aria-label="Decrease quantity of ${escape(p.name)}">−</button><span>${qty}</span><button data-qty="${id}" data-delta="1" aria-label="Increase quantity of ${escape(p.name)}" ${qty === 99 ? 'disabled' : ''}>+</button></div><button class="remove-item" data-remove="${id}">Remove</button></div></div></div>`; }).join('');
    $('#cart-summary').innerHTML = `<div class="cart-total"><div class="summary-row"><span>Subtotal</span><span>${money(originalSubtotal())}</span></div><div class="summary-row discount-row"><span>25% off all products</span><span>−${money(savings())}</span></div><div class="summary-row"><span>Estimated delivery</span><span>${shipping() ? money(shipping()) : 'On us'}</span></div>${shipping() ? `<small style="text-align:left;margin-bottom:15px">Add ${money(2999 - subtotal())} more for free demo delivery.</small>` : ''}<div class="summary-row total"><strong>Total</strong><strong>${money(subtotal() + shipping())}</strong></div><button class="primary-button" id="checkout-button">Continue to demo checkout <span>↗</span></button><small>Demo storefront · No payment will be collected.</small></div>`;
  }
  function checkout() {
    if (!count()) return;
    $('#cart-dialog').close();
    $('#checkout-content').innerHTML = `<span class="eyebrow">ONE MORE LITTLE STEP</span><h2>Make it yours.</h2><p>This is a demo checkout. No payment is collected, no order is sent, and your address is not saved.</p><div class="summary-row total"><span>${count()} items · 25% off applied · delivery included</span><strong>${money(subtotal() + shipping())}</strong></div><form id="checkout-form"><label>Your name<input name="name" autocomplete="name" required maxlength="100" placeholder="Full name"></label><label>Email address<input type="email" name="email" autocomplete="email" required maxlength="150" placeholder="you@example.com"></label><label>Delivery address<textarea name="address" autocomplete="street-address" rows="2" required minlength="10" maxlength="500" placeholder="House, street, city, and PIN code"></textarea></label><button class="primary-button">Place demo order <span>↗</span></button></form>`;
    openDialog('checkout-dialog');
  }
  document.addEventListener('click', e => {
    const close = e.target.closest('[data-close]'); if (close) document.getElementById(close.dataset.close).close();
    const detail = e.target.closest('[data-detail]'); if (detail) showDetail(Number(detail.dataset.detail));
    const addButton = e.target.closest('[data-add]'); if (addButton) add(Number(addButton.dataset.add));
    const saveButton = e.target.closest('[data-save]'); if (saveButton) toggleSaved(Number(saveButton.dataset.save));
    const detailSave = e.target.closest('[data-detail-save]'); if (detailSave) toggleSaved(Number(detailSave.dataset.detailSave));
    const category = e.target.closest('[data-category]'); if (category) { if(!category.closest('#categories')) reset(); state.category = category.dataset.category; state.limit = 12; renderCategories(); renderProducts(); if(!category.closest('#categories')) $('#shop').scrollIntoView({behavior:'smooth'}); }
    const shortcut=e.target.closest('[data-shortcut-search]');if(shortcut){reset();state.search=shortcut.dataset.shortcutSearch;$('#search').value=state.search;renderProducts();$('#shop').scrollIntoView({behavior:'smooth'});}
    const qty = e.target.closest('[data-qty]'); if (qty) { const id = qty.dataset.qty; const next = cart[id] + Number(qty.dataset.delta); if (next <= 0) delete cart[id]; else cart[id] = Math.min(next, 99); persistCart(); }
    const remove = e.target.closest('[data-remove]'); if (remove) { delete cart[remove.dataset.remove]; persistCart(); }
    if (e.target.closest('#checkout-button')) checkout();
    const nav = e.target.closest('[data-nav]'); if (nav) { reset(); if (nav.dataset.nav === 'budget') state.max = '2000'; if (nav.dataset.nav === 'new') state.sort = 'new'; renderProducts(); document.querySelectorAll('[data-nav]').forEach(a => a.classList.toggle('active', a === nav)); }
  });
  document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) { const r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close(); } }));
  $('#header-search').addEventListener('submit',e=>{e.preventDefault();$('#shop').scrollIntoView({behavior:'smooth'});});
  $('#search').addEventListener('input', e => { state.search = e.target.value.trim().toLowerCase(); state.limit = 12; renderProducts(); });
  $('#sort').addEventListener('change', e => { state.sort = e.target.value; state.limit = 12; renderProducts(); });
  $('#price-filter').addEventListener('change', e => { state.max = e.target.value; state.limit = 12; renderProducts(); });
  $('#saved-filter').addEventListener('change', e => { state.favourites = e.target.checked; state.limit = 12; renderProducts(); });
  const filterToggle = $('#filter-toggle');
  const filterPanel = $('#filter-panel');
  function setFiltersOpen(open) {
    filterPanel.hidden = !open;
    filterToggle.setAttribute('aria-expanded', String(open));
  }
  function closeFiltersOutside(event) {
    if (!filterPanel.hidden && !filterPanel.contains(event.target) && !filterToggle.contains(event.target)) {
      setFiltersOpen(false);
    }
    const active = document.activeElement;
    if (active?.tagName === 'SELECT' && !active.contains(event.target)) active.blur();
  }
  filterToggle.addEventListener('click', () => setFiltersOpen(filterPanel.hidden));
  document.addEventListener('pointerdown', closeFiltersOutside);
  document.addEventListener('click', closeFiltersOutside);
  document.addEventListener('focusin', closeFiltersOutside);
  function closeMobileMenusOnScroll() {
    if (window.matchMedia('(max-width: 760px)').matches) {
      setFiltersOpen(false);
      if (document.activeElement?.tagName === 'SELECT') document.activeElement.blur();
    }
  }
  document.addEventListener('scroll', closeMobileMenusOnScroll, { capture: true, passive: true });
  window.addEventListener('scroll', closeMobileMenusOnScroll, { passive: true });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !filterPanel.hidden) {
      setFiltersOpen(false);
      filterToggle.focus({ preventScroll: true });
    }
  });
  $('#reset-filters').addEventListener('click', reset); $('#empty-reset').addEventListener('click', reset);
  $('#load-more').addEventListener('click', () => { const n = Math.min(state.limit, filteredProducts().length); state.limit += 12; renderProducts(); const firstNew = $('#product-grid').children[n]?.querySelector('button'); firstNew?.focus({preventScroll:true}); });
  $('#cart-toggle').addEventListener('click', () => { try { sessionStorage.setItem('hemkart-shop-state',JSON.stringify(state)); } catch {} window.location.assign('bag.html'); });
  $('#saved-toggle').addEventListener('click', () => { state.favourites = !state.favourites; state.limit = 12; renderProducts(); $('#shop').scrollIntoView({behavior:'smooth'}); });
  $('#search-toggle').addEventListener('click', () => { $('#shop').scrollIntoView({behavior:'smooth'}); $('#search').focus({preventScroll:true}); });
  $('#newsletter-form').addEventListener('submit', e => { e.preventDefault(); save('hemkart-newsletter', $('#newsletter-email').value); $('#newsletter-note').textContent = 'Saved on this device. Email delivery isn’t connected yet.'; $('#newsletter-email').value = ''; toast('Your interest is saved. Thank you!'); });
  document.addEventListener('submit', e => { if (e.target.id !== 'checkout-form') return; e.preventDefault(); if (!count()) return; const amount = subtotal() + shipping(); const totalCount = count(); cart = {}; persistCart(); const orderId = `HK-${Date.now().toString(36).toUpperCase()}`; $('#checkout-content').innerHTML = `<div class="order-success"><span class="success-icon">✓</span><span class="eyebrow" style="justify-content:center">A LITTLE PRACTICE, A LOT OF JOY</span><h2>Demo order complete.</h2><p>${totalCount} finds · ${money(amount)}<br>Reference: ${orderId}</p><p>This was a preview. No payment was taken and no products will be shipped. Your bag has been cleared.</p><button class="primary-button" data-close="checkout-dialog">Keep exploring ↗</button></div>`; });
  $('#year').textContent = new Date().getFullYear();
  try { const previous = JSON.parse(sessionStorage.getItem('hemkart-shop-state')); if (previous) { if (categories.includes(previous.category)) state.category = previous.category; if (typeof previous.search === 'string') state.search = previous.search; if (['featured','price-low','price-high','name','new'].includes(previous.sort)) state.sort=previous.sort; if (['all','2000','5000','10000'].includes(previous.max)) state.max=previous.max; state.favourites=previous.favourites===true; if(Number.isInteger(previous.limit))state.limit=Math.max(12,Math.min(108,previous.limit)); $('#search').value=state.search; sessionStorage.removeItem('hemkart-shop-state'); } } catch {}
  window.addEventListener('pageshow',e=>{if(e.persisted){cart=window.HemKartStore.readCart();renderCart();updateAddButtons();}});
  const searchQuery=new URLSearchParams(location.search).get('q');if(searchQuery){state.search=searchQuery.trim().toLowerCase();state.category='All finds';state.favourites=false;state.max='all';$('#search').value=searchQuery;requestAnimationFrame(()=>$('#shop').scrollIntoView());}
  $('#featured-deals').innerHTML=[101,100,103,106,78].map(id=>byId.get(id)).filter(Boolean).map(p=>`<button class="deal-card" data-detail="${p.id}" aria-label="View ${escape(p.name)}"><img src="${p.image}" alt="${escape(p.name)}" loading="lazy"><strong>${escape(p.name)}</strong><b>${money(p.price)}</b><small>Flat 25% off</small></button>`).join('');
  renderCategories(); renderProducts(); renderCart();
})();
