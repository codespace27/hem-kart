(() => {
  const discountPercent = 25;
  const products = (window.PRODUCTS || []).map(p => {
    const assets=window.PRODUCT_ASSETS?.[p.id]||{};
    return { ...p, originalPrice:p.price, price:Math.round(p.price*(100-discountPercent))/100, photos:window.PRODUCT_PHOTOS?.[p.id]||[p.image], spinVerified:assets.spinVerified===true, spinFrames:Array.isArray(assets.spinFrames)?assets.spinFrames:[] };
  });
  const byId = new Map(products.map(p => [p.id, p]));
  function readCart() {
    let raw; try { raw = JSON.parse(localStorage.getItem('hemkart-cart')); } catch { raw = null; }
    const cart = {};
    if (raw && typeof raw === 'object' && !Array.isArray(raw)) Object.entries(raw).forEach(([id, qty]) => {
      if (byId.has(Number(id)) && Number.isInteger(qty) && qty > 0) cart[id] = Math.min(99, qty);
    });
    return cart;
  }
  window.HemKartStore = {
    products, byId, discountPercent, readCart,
    money: n => new Intl.NumberFormat('en-IN', {style:'currency',currency:'INR',minimumFractionDigits:0,maximumFractionDigits:2}).format(n),
    saveCart(cart) { try { localStorage.setItem('hemkart-cart',JSON.stringify(cart)); return true; } catch { return false; } },
    totals(cart) {
      let original = 0, subtotal = 0, count = 0;
      Object.entries(cart).forEach(([id,qty]) => { const p = byId.get(Number(id)); if (!p) return; original += p.originalPrice * qty; subtotal += p.price * qty; count += qty; });
      const shipping = !count || subtotal >= 2999 ? 0 : 99;
      return { original, subtotal, count, shipping, savings: original - subtotal, total: subtotal + shipping };
    }
  };
})();
