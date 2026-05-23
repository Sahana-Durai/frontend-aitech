/* ============================================
   NEXUS STORE - Main JavaScript
   ============================================ */

// ---- Product Data ----
const PRODUCTS = [
  { id: 1, name: "Quantum Pro Headphones", category: "electronics", price: 24999, originalPrice: 33299, rating: 4.8, reviews: 1240, badge: "hot", emoji: "🎧", description: "Immersive 3D spatial audio with active noise cancellation. 40-hour battery life and premium comfort for all-day wear.", colors: ["Midnight Black", "Arctic White", "Deep Purple"], sizes: null },
  { id: 2, name: "NexWatch Ultra", category: "electronics", price: 37499, originalPrice: 45799, rating: 4.9, reviews: 876, badge: "new", emoji: "⌚", description: "Next-gen smartwatch with health monitoring, GPS, and a stunning AMOLED display. Water-resistant to 100m.", colors: ["Space Gray", "Rose Gold", "Titanium"], sizes: null },
  { id: 3, name: "Aura Wireless Speaker", category: "electronics", price: 15799, originalPrice: 20799, rating: 4.7, reviews: 2103, badge: "sale", emoji: "🔊", description: "360° surround sound with deep bass. Portable, waterproof, and 24-hour playtime.", colors: ["Obsidian", "Pearl White"], sizes: null },
  { id: 4, name: "Phantom Laptop Stand", category: "accessories", price: 6599, originalPrice: null, rating: 4.6, reviews: 543, badge: null, emoji: "💻", description: "Ergonomic aluminum stand with adjustable height. Compatible with all laptops up to 17 inches.", colors: ["Silver", "Space Gray"], sizes: null },
  { id: 5, name: "Nebula Running Shoes", category: "fashion", price: 13299, originalPrice: 16599, rating: 4.8, reviews: 3210, badge: "hot", emoji: "👟", description: "Ultra-lightweight with responsive foam cushioning. Engineered mesh upper for breathability.", colors: ["Neon Volt", "Midnight Blue", "Crimson"], sizes: ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10", "UK 11"] },
  { id: 6, name: "Prism Mechanical Keyboard", category: "electronics", price: 18299, originalPrice: 23299, rating: 4.9, reviews: 1876, badge: "new", emoji: "⌨️", description: "RGB per-key lighting with tactile switches. Aluminum frame and detachable USB-C cable.", colors: ["Black", "White"], sizes: null },
  { id: 7, name: "Orbit Backpack", category: "accessories", price: 10799, originalPrice: 14099, rating: 4.7, reviews: 987, badge: "sale", emoji: "🎒", description: "Anti-theft design with USB charging port. 30L capacity with laptop compartment up to 16 inches.", colors: ["Charcoal", "Navy", "Olive"], sizes: null },
  { id: 8, name: "Flux Sunglasses", category: "fashion", price: 7449, originalPrice: null, rating: 4.5, reviews: 654, badge: null, emoji: "🕶️", description: "Polarized UV400 lenses with titanium frame. Lightweight and scratch-resistant.", colors: ["Gold/Brown", "Silver/Gray", "Black/Black"], sizes: null },
  { id: 9, name: "Zenith Desk Lamp", category: "home", price: 8299, originalPrice: 10799, rating: 4.6, reviews: 432, badge: "sale", emoji: "💡", description: "Adjustable color temperature and brightness. Wireless charging base and USB-A port.", colors: ["White", "Black"], sizes: null },
  { id: 10, name: "Apex Gaming Mouse", category: "electronics", price: 5799, originalPrice: 7449, rating: 4.8, reviews: 2987, badge: "hot", emoji: "🖱️", description: "25,600 DPI optical sensor with 11 programmable buttons. Ultra-lightweight at 61g.", colors: ["Black", "White"], sizes: null },
  { id: 11, name: "Solstice Hoodie", category: "fashion", price: 9949, originalPrice: 12449, rating: 4.7, reviews: 1543, badge: "new", emoji: "👕", description: "Premium heavyweight cotton blend. Oversized fit with kangaroo pocket and adjustable drawstring.", colors: ["Ash Gray", "Jet Black", "Forest Green"], sizes: ["XS", "S", "M", "L", "XL", "XXL"] },
  { id: 12, name: "Crystal Desk Organizer", category: "home", price: 4099, originalPrice: null, rating: 4.4, reviews: 321, badge: null, emoji: "🗂️", description: "Modular acrylic organizer with 8 compartments. Keeps your workspace clean and stylish.", colors: ["Clear", "Frosted"], sizes: null },
];

const CATEGORIES = [
  { id: "all", name: "All Products", icon: "✨", count: PRODUCTS.length },
  { id: "electronics", name: "Electronics", icon: "⚡", count: PRODUCTS.filter(p => p.category === "electronics").length },
  { id: "fashion", name: "Fashion", icon: "👗", count: PRODUCTS.filter(p => p.category === "fashion").length },
  { id: "accessories", name: "Accessories", icon: "🎯", count: PRODUCTS.filter(p => p.category === "accessories").length },
  { id: "home", name: "Home & Living", icon: "🏠", count: PRODUCTS.filter(p => p.category === "home").length },
];

// ---- Theme ----
const ThemeManager = {
  init() {
    const saved = localStorage.getItem('nexus-theme') || 'dark';
    this.set(saved);
  },
  toggle() {
    const current = document.documentElement.getAttribute('data-theme') || 'dark';
    this.set(current === 'dark' ? 'light' : 'dark');
  },
  set(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('nexus-theme', theme);
    const btn = document.getElementById('theme-toggle');
    if (btn) btn.innerHTML = theme === 'dark' ? '☀️' : '🌙';
  }
};

// ---- Cart ----
const Cart = {
  get() { return JSON.parse(localStorage.getItem('nexus-cart') || '[]'); },
  save(items) { localStorage.setItem('nexus-cart', JSON.stringify(items)); },
  add(productId, qty = 1, color = null, size = null) {
    const items = this.get();
    const product = PRODUCTS.find(p => p.id === productId);
    if (!product) return;
    const key = `${productId}-${color}-${size}`;
    const existing = items.find(i => i.key === key);
    if (existing) {
      existing.qty += qty;
    } else {
      items.push({ key, productId, qty, color: color || product.colors[0], size, name: product.name, price: product.price, emoji: product.emoji });
    }
    this.save(items);
    this.updateBadge();
    Toast.show(`${product.name} added to cart`, 'success', '🛒');
  },
  remove(key) {
    const items = this.get().filter(i => i.key !== key);
    this.save(items);
    this.updateBadge();
  },
  updateQty(key, delta) {
    const items = this.get();
    const item = items.find(i => i.key === key);
    if (!item) return;
    item.qty = Math.max(1, item.qty + delta);
    this.save(items);
  },
  clear() { this.save([]); this.updateBadge(); },
  count() { return this.get().reduce((s, i) => s + i.qty, 0); },
  total() { return this.get().reduce((s, i) => s + i.price * i.qty, 0); },
  updateBadge() {
    const badges = document.querySelectorAll('.cart-badge');
    const count = this.count();
    badges.forEach(b => { b.textContent = count; b.style.display = count > 0 ? 'flex' : 'none'; });
  }
};

// ---- Toast ----
const Toast = {
  show(message, type = 'info', icon = 'ℹ️', duration = 3500) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `<span class="toast-icon">${icon}</span><span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
      toast.classList.add('removing');
      setTimeout(() => toast.remove(), 300);
    }, duration);
  }
};

// ---- Loader ----
function initLoader() {
  const loader = document.getElementById('loader');
  if (!loader) return;
  setTimeout(() => loader.classList.add('hidden'), 1800);
}

// ---- Navbar ----
function initNavbar() {
  const navbar = document.querySelector('.navbar');
  const hamburger = document.querySelector('.hamburger');
  const mobileMenu = document.querySelector('.mobile-menu');

  if (navbar) {
    window.addEventListener('scroll', () => {
      navbar.classList.toggle('scrolled', window.scrollY > 50);
    });
  }

  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('open');
      mobileMenu.classList.toggle('open');
    });
    mobileMenu.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        hamburger.classList.remove('open');
        mobileMenu.classList.remove('open');
      });
    });
  }

  // Active link
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a, .mobile-menu a').forEach(a => {
    if (a.getAttribute('href') === currentPage) a.classList.add('active');
  });

  // Theme toggle
  const themeBtn = document.getElementById('theme-toggle');
  if (themeBtn) themeBtn.addEventListener('click', () => ThemeManager.toggle());

  // Search
  const searchInput = document.querySelector('.nav-search');
  if (searchInput) {
    searchInput.addEventListener('keydown', e => {
      if (e.key === 'Enter' && searchInput.value.trim()) {
        window.location.href = `products.html?search=${encodeURIComponent(searchInput.value.trim())}`;
      }
    });
  }
}

// ---- Scroll Reveal ----
function initReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => entry.target.classList.add('visible'), i * 80);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal, .reveal-left, .reveal-right').forEach(el => observer.observe(el));
}

// ---- Back to Top ----
function initBackToTop() {
  const btn = document.getElementById('back-to-top');
  if (!btn) return;
  window.addEventListener('scroll', () => btn.classList.toggle('show', window.scrollY > 400));
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

// ---- Product Card HTML ----
function productCardHTML(product) {
  const stars = '★'.repeat(Math.floor(product.rating)) + (product.rating % 1 >= 0.5 ? '½' : '') + '☆'.repeat(5 - Math.ceil(product.rating));
  const badge = product.badge ? `<span class="product-card-badge badge-${product.badge}">${product.badge}</span>` : '';
  const originalPrice = product.originalPrice ? `<span class="price-original">₹${product.originalPrice.toLocaleString('en-IN')}</span>` : '';
  return `
    <div class="product-card reveal" data-id="${product.id}" onclick="viewProduct(${product.id})">
      <div class="product-card-img-wrap">
        <div class="product-card-img">${product.emoji}</div>
        ${badge}
        <div class="product-card-actions">
          <button class="product-action-btn" title="Wishlist" onclick="event.stopPropagation(); wishlistToggle(${product.id})">♡</button>
          <button class="product-action-btn" title="Quick View" onclick="event.stopPropagation(); viewProduct(${product.id})">👁</button>
        </div>
      </div>
      <div class="product-card-body">
        <div class="product-card-category">${product.category}</div>
        <div class="product-card-name">${product.name}</div>
        <div class="product-card-rating">
          <span class="stars">${'★'.repeat(Math.floor(product.rating))}${'☆'.repeat(5 - Math.floor(product.rating))}</span>
          <span class="rating-count">(${product.reviews.toLocaleString()})</span>
        </div>
        <div class="product-card-footer">
          <div class="product-price">
            <span class="price-current">₹${product.price.toLocaleString('en-IN')}</span>
            ${originalPrice}
          </div>
          <button class="add-to-cart-btn" onclick="event.stopPropagation(); addToCartFromCard(${product.id}, this)">Add to Cart</button>
        </div>
      </div>
    </div>`;
}

function addToCartFromCard(id, btn) {
  Cart.add(id);
  btn.textContent = '✓ Added';
  btn.classList.add('added');
  setTimeout(() => { btn.textContent = 'Add to Cart'; btn.classList.remove('added'); }, 2000);
}

function viewProduct(id) {
  window.location.href = `product-detail.html?id=${id}`;
}

function wishlistToggle(id) {
  Toast.show('Added to wishlist', 'info', '♡');
}

// ---- Common Init ----
document.addEventListener('DOMContentLoaded', () => {
  ThemeManager.init();
  initLoader();
  initNavbar();
  initReveal();
  initBackToTop();
  Cart.updateBadge();

  // Page-specific init
  const page = window.location.pathname.split('/').pop() || 'index.html';
  if (page === 'index.html' || page === '') initHomePage();
  if (page === 'products.html') initProductsPage();
  if (page === 'product-detail.html') initProductDetailPage();
  if (page === 'cart.html') initCartPage();
  if (page === 'checkout.html') initCheckoutPage();
  if (page === 'contact.html') initContactPage();
});

// ============ HOME PAGE ============
function initHomePage() {
  // Render categories
  const catGrid = document.getElementById('categories-grid');
  if (catGrid) {
    catGrid.innerHTML = CATEGORIES.filter(c => c.id !== 'all').map(cat => `
      <div class="category-card reveal" onclick="window.location.href='products.html?cat=${cat.id}'">
        <span class="category-icon">${cat.icon}</span>
        <div class="category-name">${cat.name}</div>
        <div class="category-count">${cat.count} items</div>
      </div>`).join('');
  }

  // Render featured products (first 8)
  const featuredGrid = document.getElementById('featured-grid');
  if (featuredGrid) {
    featuredGrid.innerHTML = PRODUCTS.slice(0, 8).map(productCardHTML).join('');
    initReveal();
  }

  // Render trending (hot badge)
  const trendingGrid = document.getElementById('trending-grid');
  if (trendingGrid) {
    trendingGrid.innerHTML = PRODUCTS.filter(p => p.badge === 'hot' || p.badge === 'new').slice(0, 4).map(productCardHTML).join('');
    initReveal();
  }

  // Newsletter
  const newsletterForm = document.getElementById('newsletter-form');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', e => {
      e.preventDefault();
      const email = newsletterForm.querySelector('input').value;
      if (email && email.includes('@')) {
        Toast.show('Subscribed successfully!', 'success', '🎉');
        newsletterForm.reset();
      } else {
        Toast.show('Please enter a valid email', 'error', '⚠️');
      }
    });
  }

  // Animated counter
  animateCounters();
}

function animateCounters() {
  const counters = document.querySelectorAll('[data-count]');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.getAttribute('data-count'));
        let current = 0;
        const step = target / 60;
        const timer = setInterval(() => {
          current = Math.min(current + step, target);
          el.textContent = Math.floor(current).toLocaleString() + (el.getAttribute('data-suffix') || '');
          if (current >= target) clearInterval(timer);
        }, 16);
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.5 });
  counters.forEach(c => observer.observe(c));
}

// ============ PRODUCTS PAGE ============
function initProductsPage() {
  let filtered = [...PRODUCTS];
  let activeCategory = 'all';
  let maxPrice = 50000;
  let sortBy = 'default';
  let searchQuery = '';

  // Read URL params
  const params = new URLSearchParams(window.location.search);
  if (params.get('cat')) { activeCategory = params.get('cat'); }
  if (params.get('search')) { searchQuery = params.get('search'); const si = document.getElementById('products-search'); if (si) si.value = searchQuery; }

  // Category filters
  const filterOptions = document.querySelectorAll('.filter-option[data-cat]');
  filterOptions.forEach(opt => {
    if (opt.getAttribute('data-cat') === activeCategory) opt.classList.add('active');
    opt.addEventListener('click', () => {
      filterOptions.forEach(o => o.classList.remove('active'));
      opt.classList.add('active');
      activeCategory = opt.getAttribute('data-cat');
      applyFilters();
    });
  });

  // Price range
  const priceRange = document.getElementById('price-range');
  const priceLabel = document.getElementById('price-label');
  if (priceRange) {
    priceRange.addEventListener('input', () => {
      maxPrice = parseInt(priceRange.value);
      if (priceLabel) priceLabel.textContent = `₹0 – ₹${maxPrice.toLocaleString('en-IN')}`;
      applyFilters();
    });
  }

  // Sort
  const sortSelect = document.getElementById('sort-select');
  if (sortSelect) {
    sortSelect.addEventListener('change', () => { sortBy = sortSelect.value; applyFilters(); });
  }

  // Search
  const searchInput = document.getElementById('products-search');
  if (searchInput) {
    searchInput.addEventListener('input', () => { searchQuery = searchInput.value.toLowerCase(); applyFilters(); });
  }

  function applyFilters() {
    filtered = PRODUCTS.filter(p => {
      const catMatch = activeCategory === 'all' || p.category === activeCategory;
      const priceMatch = p.price <= maxPrice;
      const searchMatch = !searchQuery || p.name.toLowerCase().includes(searchQuery) || p.category.includes(searchQuery);
      return catMatch && priceMatch && searchMatch;
    });

    if (sortBy === 'price-asc') filtered.sort((a, b) => a.price - b.price);
    else if (sortBy === 'price-desc') filtered.sort((a, b) => b.price - a.price);
    else if (sortBy === 'rating') filtered.sort((a, b) => b.rating - a.rating);
    else if (sortBy === 'newest') filtered.sort((a, b) => (b.badge === 'new' ? 1 : 0) - (a.badge === 'new' ? 1 : 0));

    renderProducts();
  }

  function renderProducts() {
    const grid = document.getElementById('products-grid');
    const countEl = document.getElementById('products-count');
    if (!grid) return;
    if (filtered.length === 0) {
      grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:60px 20px;color:var(--text-secondary)"><div style="font-size:3rem;margin-bottom:16px">🔍</div><div style="font-size:1.2rem;font-weight:700;margin-bottom:8px">No products found</div><div>Try adjusting your filters</div></div>`;
    } else {
      grid.innerHTML = filtered.map(productCardHTML).join('');
      initReveal();
    }
    if (countEl) countEl.textContent = `${filtered.length} product${filtered.length !== 1 ? 's' : ''} found`;
  }

  applyFilters();
}

// ============ PRODUCT DETAIL PAGE ============
function initProductDetailPage() {
  const params = new URLSearchParams(window.location.search);
  const id = parseInt(params.get('id'));
  const product = PRODUCTS.find(p => p.id === id);
  if (!product) { window.location.href = 'products.html'; return; }

  // Populate
  document.title = `${product.name} – NEXUS`;
  const setEl = (sel, val, prop = 'textContent') => { const el = document.querySelector(sel); if (el) el[prop] = val; };

  setEl('.detail-category', product.category.toUpperCase());
  setEl('.detail-name', product.name);
  setEl('.detail-desc', product.description);
  setEl('.detail-desc-long', product.description);
  setEl('.detail-price-current', `₹${product.price.toLocaleString('en-IN')}`);
  setEl('.detail-price-original', product.originalPrice ? `₹${product.originalPrice.toLocaleString('en-IN')}` : '');
  setEl('.detail-rating-count', `(${product.reviews.toLocaleString()} reviews)`);
  setEl('.detail-stars', '★'.repeat(Math.floor(product.rating)) + '☆'.repeat(5 - Math.floor(product.rating)));
  setEl('.detail-emoji', product.emoji);
  document.querySelectorAll('.detail-thumb-emoji').forEach(el => el.textContent = product.emoji);

  // Breadcrumb
  setEl('.detail-breadcrumb-name', product.name);

  // Colors
  const colorWrap = document.getElementById('color-options');
  if (colorWrap && product.colors) {
    colorWrap.innerHTML = product.colors.map((c, i) =>
      `<button class="option-btn ${i === 0 ? 'active' : ''}" onclick="selectOption(this, 'color-options')">${c}</button>`
    ).join('');
  }

  // Sizes
  const sizeSection = document.getElementById('size-section');
  const sizeWrap = document.getElementById('size-options');
  if (sizeSection && sizeWrap) {
    if (product.sizes) {
      sizeSection.style.display = 'block';
      sizeWrap.innerHTML = product.sizes.map((s, i) =>
        `<button class="option-btn ${i === 0 ? 'active' : ''}" onclick="selectOption(this, 'size-options')">${s}</button>`
      ).join('');
    } else {
      sizeSection.style.display = 'none';
    }
  }

  // Qty
  let qty = 1;
  const qtyNum = document.getElementById('qty-num');
  document.getElementById('qty-minus')?.addEventListener('click', () => { qty = Math.max(1, qty - 1); if (qtyNum) qtyNum.textContent = qty; });
  document.getElementById('qty-plus')?.addEventListener('click', () => { qty++; if (qtyNum) qtyNum.textContent = qty; });

  // Add to cart
  document.getElementById('add-to-cart-detail')?.addEventListener('click', () => {
    const color = document.querySelector('#color-options .option-btn.active')?.textContent;
    const size = document.querySelector('#size-options .option-btn.active')?.textContent;
    Cart.add(product.id, qty, color, size);
  });

  // Related products
  const relatedGrid = document.getElementById('related-grid');
  if (relatedGrid) {
    const related = PRODUCTS.filter(p => p.category === product.category && p.id !== product.id).slice(0, 4);
    relatedGrid.innerHTML = related.map(productCardHTML).join('');
    initReveal();
  }
}

function selectOption(btn, groupId) {
  document.querySelectorAll(`#${groupId} .option-btn`).forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
}

// ============ CART PAGE ============
function initCartPage() {
  renderCart();
}

function renderCart() {
  const items = Cart.get();
  const wrap = document.getElementById('cart-items');
  const emptyState = document.getElementById('cart-empty');
  const summaryWrap = document.getElementById('order-summary');

  if (!wrap) return;

  if (items.length === 0) {
    wrap.innerHTML = '';
    if (emptyState) emptyState.style.display = 'block';
    if (summaryWrap) summaryWrap.style.display = 'none';
    return;
  }

  if (emptyState) emptyState.style.display = 'none';
  if (summaryWrap) summaryWrap.style.display = 'block';

  wrap.innerHTML = items.map(item => `
    <div class="cart-item" id="cart-item-${item.key.replace(/[^a-z0-9]/gi, '')}">
      <div class="cart-item-img">${item.emoji}</div>
      <div>
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-variant">${item.color}${item.size ? ' · ' + item.size : ''}</div>
        <div class="cart-item-price">₹${(item.price * item.qty).toLocaleString('en-IN')}</div>
      </div>
      <div class="cart-item-actions">
        <div class="qty-control">
          <button class="qty-btn" onclick="cartUpdateQty('${item.key}', -1)">−</button>
          <span class="qty-num">${item.qty}</span>
          <button class="qty-btn" onclick="cartUpdateQty('${item.key}', 1)">+</button>
        </div>
        <button class="cart-remove-btn" onclick="cartRemove('${item.key}')">🗑 Remove</button>
      </div>
    </div>`).join('');

  updateSummary();
}

function cartUpdateQty(key, delta) {
  Cart.updateQty(key, delta);
  renderCart();
}

function cartRemove(key) {
  Cart.remove(key);
  renderCart();
  Toast.show('Item removed from cart', 'info', '🗑');
}

function updateSummary() {
  const items = Cart.get();
  const subtotal = Cart.total();
  const shipping = subtotal > 0 ? (subtotal >= 2000 ? 0 : 99) : 0;
  const tax = subtotal * 0.18;
  const total = subtotal + shipping + tax;

  const setEl = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  setEl('summary-subtotal', `₹${subtotal.toLocaleString('en-IN')}`);
  setEl('summary-shipping', shipping === 0 ? 'FREE' : `₹${shipping}`);
  setEl('summary-tax', `₹${Math.round(tax).toLocaleString('en-IN')}`);
  setEl('summary-total', `₹${Math.round(total).toLocaleString('en-IN')}`);
  setEl('summary-items', `${Cart.count()} item${Cart.count() !== 1 ? 's' : ''}`);
}

// Promo code
document.addEventListener('DOMContentLoaded', () => {
  const promoBtn = document.getElementById('apply-promo');
  if (promoBtn) {
    promoBtn.addEventListener('click', () => {
      const code = document.getElementById('promo-input')?.value.trim().toUpperCase();
      if (code === 'NEXUS20') Toast.show('20% discount applied!', 'success', '🎉');
      else if (code === 'SAVE10') Toast.show('₹10 discount applied!', 'success', '🎉');
      else Toast.show('Invalid promo code', 'error', '❌');
    });
  }
});

// ============ CHECKOUT PAGE ============
function initCheckoutPage() {
  // Populate order summary
  const items = Cart.get();
  const orderItems = document.getElementById('checkout-items');
  if (orderItems) {
    if (items.length === 0) {
      orderItems.innerHTML = '<p style="color:var(--text-muted);font-size:0.9rem">Your cart is empty</p>';
    } else {
      orderItems.innerHTML = items.map(item => `
        <div style="display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid var(--border-glass)">
          <span style="font-size:2rem">${item.emoji}</span>
          <div style="flex:1">
            <div style="font-size:0.85rem;font-weight:600">${item.name}</div>
            <div style="font-size:0.75rem;color:var(--text-muted)">${item.color} × ${item.qty}</div>
          </div>
          <div style="font-weight:700;font-size:0.9rem">₹${(item.price * item.qty).toLocaleString('en-IN')}</div>
        </div>`).join('');
    }
  }

  const subtotal = Cart.total();
  const shipping = subtotal >= 2000 ? 0 : 99;
  const tax = subtotal * 0.18;
  const total = subtotal + shipping + tax;
  const setEl = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  setEl('co-subtotal', `₹${subtotal.toLocaleString('en-IN')}`);
  setEl('co-shipping', shipping === 0 ? 'FREE' : `₹${shipping}`);
  setEl('co-tax', `₹${Math.round(tax).toLocaleString('en-IN')}`);
  setEl('co-total', `₹${Math.round(total).toLocaleString('en-IN')}`);

  // Payment method selection
  document.querySelectorAll('.payment-method').forEach(method => {
    method.addEventListener('click', () => {
      document.querySelectorAll('.payment-method').forEach(m => m.classList.remove('active'));
      method.classList.add('active');
    });
  });

  // Form validation & submit
  const form = document.getElementById('checkout-form');
  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (validateCheckoutForm()) {
        submitOrder();
      }
    });
  }
}

function validateCheckoutForm() {
  let valid = true;
  const required = document.querySelectorAll('#checkout-form [required]');
  required.forEach(input => {
    const error = input.parentElement.querySelector('.form-error');
    if (!input.value.trim()) {
      input.classList.add('error');
      if (error) { error.textContent = 'This field is required'; error.classList.add('show'); }
      valid = false;
    } else if (input.type === 'email' && !input.value.includes('@')) {
      input.classList.add('error');
      if (error) { error.textContent = 'Enter a valid email'; error.classList.add('show'); }
      valid = false;
    } else {
      input.classList.remove('error');
      if (error) error.classList.remove('show');
    }
  });
  return valid;
}

function submitOrder() {
  const btn = document.getElementById('place-order-btn');
  if (btn) { btn.textContent = 'Processing...'; btn.disabled = true; }
  setTimeout(() => {
    Cart.clear();
    const form = document.getElementById('checkout-form');
    const success = document.getElementById('checkout-success');
    if (form) form.style.display = 'none';
    if (success) success.style.display = 'block';
    const orderNum = document.getElementById('order-number');
    if (orderNum) orderNum.textContent = '#NX' + Math.floor(Math.random() * 900000 + 100000);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, 2000);
}

// ============ CONTACT PAGE ============
function initContactPage() {
  const form = document.getElementById('contact-form');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    let valid = true;
    form.querySelectorAll('[required]').forEach(input => {
      const error = input.parentElement.querySelector('.form-error');
      if (!input.value.trim()) {
        input.classList.add('error');
        if (error) { error.textContent = 'This field is required'; error.classList.add('show'); }
        valid = false;
      } else {
        input.classList.remove('error');
        if (error) error.classList.remove('show');
      }
    });
    if (valid) {
      const btn = form.querySelector('button[type="submit"]');
      if (btn) { btn.textContent = 'Sending...'; btn.disabled = true; }
      setTimeout(() => {
        Toast.show('Message sent! We\'ll get back to you soon.', 'success', '✉️');
        form.reset();
        if (btn) { btn.textContent = 'Send Message'; btn.disabled = false; }
      }, 1500);
    }
  });

  // Live validation
  form.querySelectorAll('input, textarea').forEach(input => {
    input.addEventListener('blur', () => {
      const error = input.parentElement.querySelector('.form-error');
      if (input.required && !input.value.trim()) {
        input.classList.add('error');
        if (error) { error.textContent = 'This field is required'; error.classList.add('show'); }
      } else {
        input.classList.remove('error');
        if (error) error.classList.remove('show');
      }
    });
  });
}
