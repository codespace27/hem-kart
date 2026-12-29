# Hem kart

A responsive storefront with exactly 100 demo products and an automatic 25% discount. Open index.html directly or use the localhost preview at http://localhost:3000. All product data and imagery are saved locally; optional Google Fonts have system fallbacks.

Search, filters, sorting, favourites, a persistent shopping bag, quantity controls, recommendations, and validated demo checkout are included. Add to cart increases the cart count without leaving the current page. The cart icon opens bag.html. No real payments, orders, or email delivery are connected.

Product photography

The site uses 241 original catalog photographs across 100 products. 61 products have multiple photos; 39 have only one. The AirPods Max Silver has one photograph. Photo galleries support thumbnails, arrows, swipe, and keyboard navigation. The site does not show illustrative 3D models, fake rear views, mirrored photos, or incomplete galleries labelled as 360-degree views.

Genuine 360-degree assets

No complete rotation sequences are currently available in the catalog. Add ordered photographs of the actual product covering a full turn to product-assets.js, keyed by product ID, with spinVerified: true and spinFrames: [local image paths]. The manual frame viewer accepts at least 12 frames; 24–72 evenly spaced photographs are recommended. Verified complete sequences enable the 360-degree label and manual drag controls. Automatic spinning is disabled. Real GLB/GLTF files can also be integrated once supplied; none are currently included.

Validation

verification-results.json records the latest browser checks. verify.html tests original-image availability, truthful 360-degree availability, photo navigation, responsive layout, and shopping behavior using an isolated browser profile.

Product data and images: https://dummyjson.com/products. Product brands belong to their respective owners. Prices and availability are illustrative.

Marketplace design

The storefront uses an orange marketplace layout with a sticky search header, illustrated department shortcuts, promotional banners, an electronics deal shelf, compact product listings, and a matching cart page. Header search works live; Enter jumps to matching products. Department shortcuts clear previous searches, and search from the cart opens matching results on the storefront. Hem kart branding, the 100-product catalog, original imagery, automatic 25% discount, and demo checkout are retained.

Mobile menu dismissal

Filters close on mobile page or nested scrolling, outside taps or clicks, keyboard focus leaving the panel, and Escape. Using controls inside the panel keeps it open, and selected filters survive dismissal. Native sort focus is also cleared on mobile scrolling. Desktop filters remain available during scrolling.

Run menu-verify.html in a real-time browser for the menu and in-place cart regression checks. Use its Download test report button to export the browser-generated results. menu-verification-results.json contains the real-time browser run; menu-headless-verification-results.json retains the earlier headless run separately, including its two scroll-timing failures. The broader shopping suite is in verify.html.

Added-item confirmation

Adding a product shows a bottom-screen message with a green tick and Added to cart. The message slides up, dismisses automatically, and stays visible above product dialogs. Product buttons remain Add to cart, and the cart count updates without navigation. The same feedback is used for cart recommendations. cart-feedback.js provides the shared notification. tick-verify.html covers this behavior; its generated results are in tick-verification-results.json.
