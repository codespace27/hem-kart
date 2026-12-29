(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const store = window.HemKartStore;
  const { products, byId, money } = store;
  let cart = store.readCart();
  let addedId = Number(new URLSearchParams(location.search).get('added'));
  const esc = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const prices = (p,q=1) => `<span class="sale-price">${money(p.price*q)}</span><del class="original-price">${money(p.originalPrice*q)}</del>`;
  let timer;
  function toast(s) { $('#toast').textContent=s;$('#toast').classList.add('visible');clearTimeout(timer);timer=setTimeout(()=>$('#toast').classList.remove('visible'),2500); }
  function persist() { store.saveCart(cart); render(); }
  function render() {
    const t = store.totals(cart);
    $('#bag-item-count').textContent=`(${t.count})`;
    const added = byId.get(addedId);
    $('#added-message').textContent=added&&cart[addedId]?`✓ ADDED TO YOUR CART: ${added.name}`:'YOUR HEM KART CART';
    $('#bag-heading').innerHTML=t.count?'Added to your cart':'Your cart is empty';
    $('#bag-intro').innerHTML=t.count?'Your products are ready, with 25% off automatically applied.<br>Continue shopping or proceed to demo checkout.':'Explore 100 products across your favourite categories.<br>Every product comes with 25% off.';
    $('#bag-lines').innerHTML = t.count ? Object.entries(cart).map(([id,q])=>{const p=byId.get(Number(id));return `<article class="bag-line ${Number(id)===addedId?'just-added':''}" data-line="${id}"><div class="bag-photo"><img src="${p.image}" alt="${esc(p.name)}"><button class="bag-view-photos" data-open-product="${p.id}" aria-label="View actual photos of ${esc(p.name)}">Photos</button></div><div class="bag-line-copy"><span class="eyebrow">${esc(p.category)} · 25% OFF</span><h3>${esc(p.name)}</h3><div class="product-price">${prices(p)}</div><div class="bag-line-bottom"><div class="quantity"><button data-qty="${id}" data-delta="-1" aria-label="Decrease quantity of ${esc(p.name)}">−</button><span>${q}</span><button data-qty="${id}" data-delta="1" aria-label="Increase quantity of ${esc(p.name)}" ${q>=99?'disabled':''}>+</button></div><button class="remove-item" data-remove="${id}">Remove</button></div></div><span class="bag-line-total">${money(p.price*q)}</span></article>`;}).join(''):'<div class="bag-empty"><span>✳</span><h3>Your next favourite is out there.</h3><p>Explore 100 finds, all with 25% off.</p><a class="primary-button" href="index.html#shop">Start exploring ↗</a></div>';
    $('#bag-totals').innerHTML=`<div class="summary-row"><span>Subtotal</span><span>${money(t.original)}</span></div><div class="summary-row discount-row"><span>25% off all products</span><span>−${money(t.savings)}</span></div><div class="summary-row"><span>Estimated delivery</span><span>${t.shipping?money(t.shipping):t.count?'On us':'—'}</span></div><div class="shipping-progress">${!t.count?'Your next happy find is one click away.':t.shipping?`You’re ${money(2999-t.subtotal)} away from free demo delivery.`:'A little extra joy: free demo delivery.'}<div class="shipping-track"><span style="width:${Math.min(100,t.subtotal/2999*100)}%"></span></div></div><div class="summary-row total"><strong>Total</strong><strong>${money(t.total)}</strong></div><button class="primary-button" id="bag-checkout" ${!t.count?'disabled':''}>Continue to demo checkout <span>↗</span></button><a class="outline-button" href="index.html#shop">← Continue shopping</a>`;
    const ids=[101,90,47,6,45,100,83,46];
    const recommendations=[...ids.map(id=>byId.get(id)).filter(Boolean),...products].filter((p,i,a)=>!cart[p.id]&&a.findIndex(x=>x.id===p.id)===i).slice(0,4);
    $('#recommendations').innerHTML=recommendations.map(p=>`<article class="product-card"><div class="product-image"><button class="image-button" data-open-product="${p.id}" aria-label="View actual photos of ${esc(p.name)}"><img src="${p.image}" alt="${esc(p.name)}" loading="lazy"></button><span class="product-tag orange">25% OFF</span></div><div class="product-meta"><span>${esc(p.category)}</span></div><h3>${esc(p.name)}</h3><div class="product-bottom"><span class="product-price">${prices(p)}</span><button class="add-button" data-add="${p.id}" aria-label="Add ${esc(p.name)} to bag">Add to cart <span>+</span></button></div></article>`).join('');
    document.dispatchEvent(new CustomEvent('hemkart:bag'));
  }
  function checkout() {
    const t=store.totals(cart);if(!t.count)return;
    $('#checkout-content').innerHTML=`<span class="eyebrow">ONE MORE LITTLE STEP</span><h2>Make it yours.</h2><p>This is a demo checkout. No payment is collected, no order is sent, and your address is not saved.</p><div class="summary-row total"><span>${t.count} items · 25% off applied</span><strong>${money(t.total)}</strong></div><form id="bag-checkout-form"><label>Your name<input name="name" autocomplete="name" required maxlength="100" placeholder="Full name"></label><label>Email address<input type="email" name="email" autocomplete="email" required maxlength="150" placeholder="you@example.com"></label><label>Delivery address<textarea name="address" autocomplete="street-address" rows="2" required minlength="10" maxlength="500" placeholder="House, street, city, and PIN code"></textarea></label><button class="primary-button">Place demo order <span>↗</span></button></form>`;
    $('#checkout-dialog').showModal();
  }
  document.addEventListener('click',e=>{
    const q=e.target.closest('[data-qty]');if(q){const id=q.dataset.qty;const next=cart[id]+Number(q.dataset.delta);if(next<=0)delete cart[id];else cart[id]=Math.min(99,next);persist();}
    const r=e.target.closest('[data-remove]');if(r){delete cart[r.dataset.remove];persist();toast('Find removed from your bag.');}
    const a=e.target.closest('[data-add]');if(a){const id=Number(a.dataset.add);if((cart[id]||0)>=99){toast('You can add up to 99 of each find.');return;}cart[id]=(cart[id]||0)+1;addedId=id;history.replaceState(null,'',`bag.html?added=${id}`);persist();toast('Another good find, added to your bag.');}
    if(e.target.closest('#bag-checkout'))checkout();
    if(e.target.closest('[data-close]'))$('#checkout-dialog').close();
  });
  document.addEventListener('submit',e=>{if(e.target.id!=='bag-checkout-form')return;e.preventDefault();const t=store.totals(cart);if(!t.count)return;cart={};persist();$('#checkout-content').innerHTML=`<div class="order-success"><span class="success-icon">✓</span><span class="eyebrow" style="justify-content:center">A LITTLE PRACTICE, A LOT OF JOY</span><h2>Demo order complete.</h2><p>${t.count} finds · ${money(t.total)}<br>Reference: HK-${Date.now().toString(36).toUpperCase()}</p><p>This was a preview. No payment was taken and no products will be shipped. Your bag has been cleared.</p><a class="primary-button" href="index.html#shop">Continue shopping ↗</a></div>`;});
  $('#checkout-dialog').addEventListener('click',e=>{if(e.target!==e.currentTarget)return;const r=e.currentTarget.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.currentTarget.close();});
  window.addEventListener('pageshow',()=>{cart=store.readCart();render();});
  render();
})();
