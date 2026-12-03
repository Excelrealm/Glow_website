import { PRODUCTS, FREE_SHIPPING_THRESHOLD } from './data.js';

// Application State
const state = {
  filter: 'all',
  sort: 'featured',
  search: '',
  cart: [],
  wishlist: new Set(),
  selectedVariants: {},
  quickViewProduct: null
};

// Initialize Default Selected Variants
PRODUCTS.forEach((product) => {
  state.selectedVariants[product.id] = product.variants[0];
});

// Helper Utilities
const formatMoney = (amount) => `$${amount.toFixed(2)}`;

let toastTimeout;
function showToast(message) {
  const toastEl = document.getElementById('toast');
  toastEl.textContent = message;
  toastEl.classList.remove('opacity-0');
  toastEl.classList.add('opacity-100');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toastEl.classList.remove('opacity-100');
    toastEl.classList.add('opacity-0');
  }, 2200);
}

// Render Catalog Grid
function renderProducts() {
  const grid = document.getElementById('product-grid');
  const searchBanner = document.getElementById('active-search-banner');
  const searchTermEl = document.getElementById('active-search-term');

  let filtered = PRODUCTS.filter((product) => {
    const matchesCategory = state.filter === 'all' || product.category === state.filter;
    const query = state.search.trim().toLowerCase();
    const matchesSearch =
      !query ||
      product.title.toLowerCase().includes(query) ||
      product.description.toLowerCase().includes(query) ||
      product.categoryLabel.toLowerCase().includes(query);
    return matchesCategory && matchesSearch;
  });

  if (state.sort === 'price-asc') {
    filtered = [...filtered].sort((a, b) => a.price - b.price);
  } else if (state.sort === 'price-desc') {
    filtered = [...filtered].sort((a, b) => b.price - a.price);
  }

  if (state.search.trim()) {
    searchBanner.classList.remove('hidden');
    searchTermEl.textContent = state.search.trim();
  } else {
    searchBanner.classList.add('hidden');
  }

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="col-span-full py-16 text-center space-y-3">
        <p class="font-serif text-2xl text-espresso">No matching rituals found.</p>
        <p class="text-xs text-espresso/70">Try adjusting your search or browsing all categories.</p>
        <button id="empty-reset-btn" class="mt-2 px-6 py-2.5 rounded-full bg-espresso text-alabaster text-xs uppercase tracking-wider">
          View All Products
        </button>
      </div>
    `;
    document.getElementById('empty-reset-btn')?.addEventListener('click', resetFilters);
    return;
  }

  grid.innerHTML = filtered
    .map((product) => {
      const isWishlisted = state.wishlist.has(product.id);
      const selectedVar = state.selectedVariants[product.id];

      return `
        <article class="group flex flex-col justify-between">
          <div>
            <!-- Image Container -->
            <div class="relative aspect-[4/5] rounded-2xl overflow-hidden bg-oat-dark">
              <img
                src="${product.image}"
                alt="${product.title}"
                class="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 cursor-pointer"
                data-quickview="${product.id}"
              />

              <!-- Badge -->
              <span class="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-alabaster/90 backdrop-blur-xs text-[10px] uppercase tracking-[0.14em] text-espresso font-medium">
                ${product.badge}
              </span>

              <!-- Wishlist Toggle -->
              <button
                data-toggle-wish="${product.id}"
                aria-label="Save to wishlist"
                class="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-alabaster/90 backdrop-blur-xs flex items-center justify-center text-espresso hover:scale-105 transition-transform"
              >
                <svg class="w-4 h-4 ${isWishlisted ? 'fill-clay text-clay' : 'fill-none text-espresso'}" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 20.5s-7.5-4.8-9.3-9.2C1.2 7.7 3.7 4.5 7.2 4.5c2 0 3.7 1 4.8 2.6 1.1-1.6 2.8-2.6 4.8-2.6 3.5 0 6 3.2 4.5 6.8-1.8 4.4-9.3 9.2-9.3 9.2z"></path>
                </svg>
              </button>

              <!-- Quick View Overlay Button -->
              <button
                data-quickview="${product.id}"
                class="absolute bottom-3.5 left-3.5 right-3.5 py-2.5 rounded-full bg-alabaster/95 text-espresso text-[11px] uppercase tracking-[0.14em] font-medium opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 shadow-sm hover:bg-espresso hover:text-alabaster"
              >
                Quick View
              </button>
            </div>

            <!-- Metadata -->
            <div class="mt-4 flex items-start justify-between gap-2">
              <div>
                <p class="text-[10px] uppercase tracking-[0.16em] text-clay font-semibold">${product.categoryLabel}</p>
                <h3 data-quickview="${product.id}" class="font-serif text-xl text-espresso leading-snug mt-0.5 cursor-pointer hover:text-clay transition-colors">
                  ${product.title}
                </h3>
              </div>
              <span class="text-sm font-semibold text-espresso shrink-0 mt-1">${formatMoney(product.price)}</span>
            </div>

            <!-- Variant Pills -->
            <div class="mt-3 flex flex-wrap gap-1.5">
              ${product.variants
                .map(
                  (variant) => `
                <button
                  data-select-variant="${product.id}"
                  data-variant-value="${variant}"
                  class="px-2.5 py-1 rounded-md text-[11px] border transition-colors ${
                    selectedVar === variant
                      ? 'border-espresso bg-espresso text-alabaster'
                      : 'border-espresso/20 text-espresso/75 hover:border-espresso'
                  }"
                >
                  ${variant}
                </button>
              `
                )
                .join('')}
            </div>
          </div>

          <!-- Add to Bag CTA -->
          <button
            data-add-cart="${product.id}"
            class="mt-4 w-full py-3 rounded-full border border-espresso text-espresso text-xs uppercase tracking-[0.14em] font-medium hover:bg-espresso hover:text-alabaster transition-colors"
          >
            Add to Bag — ${formatMoney(product.price)}
          </button>
        </article>
      `;
    })
    .join('');
}

// Cart Management
function addToCart(productId, customVariant = null) {
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!product) return;

  const variant = customVariant || state.selectedVariants[productId] || product.variants[0];
  const existingItem = state.cart.find((item) => item.id === productId && item.variant === variant);

  if (existingItem) {
    existingItem.qty += 1;
  } else {
    state.cart.push({
      id: product.id,
      title: product.title,
      price: product.price,
      image: product.image,
      variant,
      qty: 1
    });
  }

  updateCartUI();
  showToast(`Added ${product.title} (${variant}) to bag`);
}

function updateCartQty(index, delta) {
  const item = state.cart[index];
  if (!item) return;

  item.qty += delta;
  if (item.qty <= 0) {
    state.cart.splice(index, 1);
  }
  updateCartUI();
}

function updateCartUI() {
  const badge = document.getElementById('cart-badge');
  const drawerCount = document.getElementById('drawer-count');
  const container = document.getElementById('cart-items-container');
  const subtotalEl = document.getElementById('cart-subtotal');
  const shippingText = document.getElementById('shipping-status-text');
  const progressBar = document.getElementById('shipping-progress-bar');
  const cartFooter = document.getElementById('cart-footer');

  const totalItems = state.cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  badge.textContent = totalItems;
  drawerCount.textContent = totalItems;
  subtotalEl.textContent = formatMoney(subtotal);

  // Update Free Shipping Progress
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const pct = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);
  progressBar.style.width = `${pct}%`;

  if (subtotal >= FREE_SHIPPING_THRESHOLD) {
    shippingText.innerHTML = `You've unlocked <strong>Complimentary Express Shipping</strong>!`;
  } else {
    shippingText.innerHTML = `Add <strong>${formatMoney(remaining)}</strong> more for complimentary express shipping.`;
  }

  if (state.cart.length === 0) {
    cartFooter.classList.add('hidden');
    container.innerHTML = `
      <div class="h-full flex flex-col items-center justify-center text-center py-12 space-y-4">
        <p class="font-serif text-2xl text-espresso">Your bag is currently empty.</p>
        <p class="text-xs text-espresso/70 max-w-xs">Explore our virgin HD lace wigs, botanical scalp elixirs, and glow skincare.</p>
        <button id="empty-bag-shop-btn" class="px-6 py-3 rounded-full bg-espresso text-alabaster text-xs uppercase tracking-[0.14em]">
          Start Shopping
        </button>
      </div>
    `;
    document.getElementById('empty-bag-shop-btn')?.addEventListener('click', closeCartDrawer);
    return;
  }

  cartFooter.classList.remove('hidden');
  container.innerHTML = state.cart
    .map(
      (item, idx) => `
      <div class="flex gap-4 pb-5 border-b border-espresso/10">
        <img src="${item.image}" alt="${item.title}" class="w-20 h-24 rounded-xl object-cover bg-oat-dark shrink-0" />
        <div class="flex-1 flex flex-col justify-between">
          <div>
            <div class="flex justify-between gap-2">
              <h4 class="font-serif text-lg text-espresso leading-tight">${item.title}</h4>
              <button data-remove-cart="${idx}" class="text-xs text-espresso/50 hover:text-espresso">&times;</button>
            </div>
            <p class="text-[11px] text-espresso/65 mt-0.5">Option: ${item.variant}</p>
          </div>

          <div class="flex items-center justify-between mt-3">
            <div class="inline-flex items-center border border-espresso/20 rounded-full">
              <button data-qty-delta="${idx}" data-delta="-1" class="px-2.5 py-1 text-xs hover:bg-oat rounded-l-full">&minus;</button>
              <span class="px-2.5 text-xs font-medium">${item.qty}</span>
              <button data-qty-delta="${idx}" data-delta="1" class="px-2.5 py-1 text-xs hover:bg-oat rounded-r-full">+</button>
            </div>
            <span class="text-xs font-semibold text-espresso">${formatMoney(item.price * item.qty)}</span>
          </div>
        </div>
      </div>
    `
    )
    .join('');
}

// Wishlist Management
function toggleWishlist(productId) {
  if (state.wishlist.has(productId)) {
    state.wishlist.delete(productId);
    showToast('Removed from saved favorites');
  } else {
    state.wishlist.add(productId);
    showToast('Saved to your favorites');
  }
  updateWishlistUI();
  renderProducts();
}

function updateWishlistUI() {
  const badge = document.getElementById('wishlist-badge');
  const container = document.getElementById('wishlist-items-container');
  const count = state.wishlist.size;

  badge.textContent = count;
  badge.classList.toggle('hidden', count === 0);

  if (count === 0) {
    container.innerHTML = `
      <div class="h-full flex flex-col items-center justify-center text-center py-12 space-y-3">
        <p class="font-serif text-2xl text-espresso">No saved items yet.</p>
        <p class="text-xs text-espresso/70 max-w-xs">Tap the heart icon on any wig or skincare formula to save it here.</p>
      </div>
    `;
    return;
  }

  const savedProducts = PRODUCTS.filter((product) => state.wishlist.has(product.id));
  container.innerHTML = savedProducts
    .map(
      (product) => `
      <div class="flex gap-4 pb-4 border-b border-espresso/10">
        <img src="${product.image}" alt="${product.title}" class="w-20 h-24 rounded-xl object-cover bg-oat-dark shrink-0" />
        <div class="flex-1 flex flex-col justify-between">
          <div>
            <h4 class="font-serif text-lg text-espresso leading-tight">${product.title}</h4>
            <p class="text-xs font-semibold text-espresso mt-1">${formatMoney(product.price)}</p>
          </div>
          <div class="flex items-center gap-3 mt-2">
            <button data-move-to-bag="${product.id}" class="px-4 py-1.5 rounded-full bg-espresso text-alabaster text-[11px] uppercase tracking-wider">
              Add to Bag
            </button>
            <button data-toggle-wish="${product.id}" class="text-xs text-espresso/60 underline hover:text-espresso">
              Remove
            </button>
          </div>
        </div>
      </div>
    `
    )
    .join('');
}

// Quick View Modal
function openQuickView(productId) {
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!product) return;

  state.quickViewProduct = product;
  const modal = document.getElementById('quickview-modal');

  document.getElementById('qv-image').src = product.image;
  document.getElementById('qv-image').alt = product.title;
  document.getElementById('qv-category').textContent = product.categoryLabel;
  document.getElementById('qv-title').textContent = product.title;
  document.getElementById('qv-price').textContent = formatMoney(product.price);
  document.getElementById('qv-desc').textContent = product.description;

  const variantsEl = document.getElementById('qv-variants');
  const renderQvVariants = () => {
    const activeVar = state.selectedVariants[product.id];
    variantsEl.innerHTML = product.variants
      .map(
        (variant) => `
        <button
          data-qv-variant="${variant}"
          class="px-3.5 py-1.5 rounded-full text-xs border transition-colors ${
            activeVar === variant
              ? 'border-espresso bg-espresso text-alabaster'
              : 'border-espresso/25 text-espresso hover:border-espresso'
          }"
        >
          ${variant}
        </button>
      `
      )
      .join('');
  };
  renderQvVariants();

  variantsEl.onclick = (event) => {
    const btn = event.target.closest('[data-qv-variant]');
    if (!btn) return;
    state.selectedVariants[product.id] = btn.dataset.qvVariant;
    renderQvVariants();
    renderProducts();
  };

  document.getElementById('qv-highlights').innerHTML = product.highlights
    .map((highlight) => `<li class="flex items-center gap-2"><span class="text-clay">&#10003;</span> ${highlight}</li>`)
    .join('');

  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeQuickView() {
  const modal = document.getElementById('quickview-modal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
  state.quickViewProduct = null;
}

// Filter & Navigation Helpers
function setCategoryFilter(category, shouldScroll = false) {
  state.filter = category;

  document.querySelectorAll('.filter-pill').forEach((btn) => {
    const isMatch = btn.dataset.filter === category;
    btn.classList.toggle('bg-espresso', isMatch);
    btn.classList.toggle('text-alabaster', isMatch);
    btn.classList.toggle('border-espresso', isMatch);
    btn.classList.toggle('border-espresso/25', !isMatch);
    btn.classList.toggle('text-espresso', !isMatch);
  });

  renderProducts();

  if (shouldScroll) {
    document.getElementById('catalog-section').scrollIntoView({ behavior: 'smooth' });
  }
}

function resetFilters() {
  state.filter = 'all';
  state.search = '';
  state.sort = 'featured';
  document.getElementById('search-input').value = '';
  document.getElementById('sort-select').value = 'featured';
  setCategoryFilter('all', false);
}

// Drawers Open/Close
const openCartDrawer = () => document.getElementById('cart-drawer-backdrop').classList.remove('hidden');
const closeCartDrawer = () => document.getElementById('cart-drawer-backdrop').classList.add('hidden');
const openWishlistDrawer = () => document.getElementById('wishlist-drawer-backdrop').classList.remove('hidden');
const closeWishlistDrawer = () => document.getElementById('wishlist-drawer-backdrop').classList.add('hidden');

// Global Event Delegation
function bindEvents() {
  document.addEventListener('click', (event) => {
    // Filter pills
    const filterBtn = event.target.closest('[data-filter]');
    if (filterBtn) {
      setCategoryFilter(filterBtn.dataset.filter, false);
      return;
    }

    // Header / Hero / Footer nav filter triggers
    const navFilterBtn = event.target.closest('[data-nav-filter]');
    if (navFilterBtn) {
      document.getElementById('mobile-nav-panel').classList.add('hidden');
      setCategoryFilter(navFilterBtn.dataset.navFilter, true);
      return;
    }

    // Category Showcase Cards
    const catCard = event.target.closest('[data-category-card]');
    if (catCard) {
      setCategoryFilter(catCard.dataset.categoryCard, true);
      return;
    }

    // Variant selector on Product Card
    const variantBtn = event.target.closest('[data-select-variant]');
    if (variantBtn) {
      const productId = variantBtn.dataset.selectVariant;
      state.selectedVariants[productId] = variantBtn.dataset.variantValue;
      renderProducts();
      return;
    }

    // Add to Cart on Product Card
    const addCartBtn = event.target.closest('[data-add-cart]');
    if (addCartBtn) {
      addToCart(addCartBtn.dataset.addCart);
      return;
    }

    // Quick View trigger
    const qvBtn = event.target.closest('[data-quickview]');
    if (qvBtn) {
      openQuickView(qvBtn.dataset.quickview);
      return;
    }

    // Wishlist toggle
    const wishBtn = event.target.closest('[data-toggle-wish]');
    if (wishBtn) {
      toggleWishlist(wishBtn.dataset.toggleWish);
      return;
    }

    // Move wishlist item to bag
    const moveBagBtn = event.target.closest('[data-move-to-bag]');
    if (moveBagBtn) {
      addToCart(moveBagBtn.dataset.moveToBag);
      closeWishlistDrawer();
      openCartDrawer();
      return;
    }

    // Cart quantity controls
    const qtyBtn = event.target.closest('[data-qty-delta]');
    if (qtyBtn) {
      updateCartQty(Number(qtyBtn.dataset.qtyDelta), Number(qtyBtn.dataset.delta));
      return;
    }

    // Cart remove item
    const removeBtn = event.target.closest('[data-remove-cart]');
    if (removeBtn) {
      state.cart.splice(Number(removeBtn.dataset.removeCart), 1);
      updateCartUI();
      return;
    }
  });

  // Sort & Search Controls
  document.getElementById('sort-select').addEventListener('change', (event) => {
    state.sort = event.target.value;
    renderProducts();
  });

  document.getElementById('search-toggle-btn').addEventListener('click', () => {
    const panel = document.getElementById('search-bar-panel');
    panel.classList.toggle('hidden');
    if (!panel.classList.contains('hidden')) {
      document.getElementById('search-input').focus();
    }
  });

  document.getElementById('search-clear-btn').addEventListener('click', () => {
    document.getElementById('search-bar-panel').classList.add('hidden');
  });

  document.getElementById('search-input').addEventListener('input', (event) => {
    state.search = event.target.value;
    renderProducts();
  });

  document.getElementById('reset-filters-btn').addEventListener('click', resetFilters);

  // Mobile Menu Toggle
  document.getElementById('mobile-menu-btn').addEventListener('click', () => {
    document.getElementById('mobile-nav-panel').classList.toggle('hidden');
  });

  // Quick View Modal Controls
  document.getElementById('quickview-close').addEventListener('click', closeQuickView);
  document.getElementById('quickview-modal').addEventListener('click', (event) => {
    if (event.target.id === 'quickview-modal') closeQuickView();
  });
  document.getElementById('qv-add-btn').addEventListener('click', () => {
    if (state.quickViewProduct) {
      addToCart(state.quickViewProduct.id);
      closeQuickView();
      openCartDrawer();
    }
  });

  // Cart & Wishlist Drawer Controls
  document.getElementById('cart-open-btn').addEventListener('click', openCartDrawer);
  document.getElementById('cart-close-btn').addEventListener('click', closeCartDrawer);
  document.getElementById('cart-drawer-backdrop').addEventListener('click', (event) => {
    if (event.target.id === 'cart-drawer-backdrop') closeCartDrawer();
  });

  document.getElementById('wishlist-open-btn').addEventListener('click', openWishlistDrawer);
  document.getElementById('wishlist-close-btn').addEventListener('click', closeWishlistDrawer);
  document.getElementById('wishlist-drawer-backdrop').addEventListener('click', (event) => {
    if (event.target.id === 'wishlist-drawer-backdrop') closeWishlistDrawer();
  });

  // Checkout Simulation
  document.getElementById('checkout-btn').addEventListener('click', () => {
    closeCartDrawer();
    state.cart = [];
    updateCartUI();
    const modal = document.getElementById('checkout-modal');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  });

  document.getElementById('checkout-done-btn').addEventListener('click', () => {
    const modal = document.getElementById('checkout-modal');
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  });

  // Newsletter Form
  document.getElementById('newsletter-form').addEventListener('submit', (event) => {
    event.preventDefault();
    document.getElementById('newsletter-msg').classList.remove('hidden');
    event.target.reset();
  });
}

// Initialize Application
function init() {
  bindEvents();
  renderProducts();
  updateCartUI();
  updateWishlistUI();
}

init();