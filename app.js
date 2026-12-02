// Telegram WebApp SDK reference
const tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
const isInsideTelegram = Boolean(tg && tg.initData && tg.initData.length > 0);

// Inline SVG fallback if an external image fails to load
const FALLBACK_SVG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="500" viewBox="0 0 400 500">
      <rect width="400" height="500" fill="#E8F0FA"/>
      <path d="M140 160 L175 140 Q200 155 225 140 L260 160 L285 215 L250 230 L240 205 L240 340 L160 340 L160 205 L150 230 L115 215 Z" fill="#2563EB" opacity="0.22" stroke="#2563EB" stroke-width="4" stroke-linejoin="round"/>
      <text x="200" y="385" text-anchor="middle" font-family="sans-serif" font-size="18" fill="#1E293B" opacity="0.65">Nordic Wear</text>
    </svg>`
  );

// Product Catalog (8 items across 4 categories)
const PRODUCTS = [
  {
    id: 1,
    name: "Minimalist Oq Futbolka",
    category: "Futbolkalar",
    price: 135000,
    sizes: ["S", "M", "L", "XL"],
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 2,
    name: "Oversize Qora Futbolka",
    category: "Futbolkalar",
    price: 155000,
    sizes: ["S", "M", "L", "XL"],
    image: "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 3,
    name: "Klassik Ko‘k Xudi",
    category: "Xudilar",
    price: 320000,
    sizes: ["S", "M", "L", "XL"],
    image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 4,
    name: "Issiq Flis Xudi",
    category: "Xudilar",
    price: 345000,
    sizes: ["S", "M", "L", "XL"],
    image: "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 5,
    name: "Slim Fit Jinsi Shim",
    category: "Shimlar",
    price: 290000,
    sizes: ["S", "M", "L", "XL"],
    image: "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 6,
    name: "Kargo Sport Shim",
    category: "Shimlar",
    price: 265000,
    sizes: ["S", "M", "L", "XL"],
    image: "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 7,
    name: "Yengil Yugurish Krossovkasi",
    category: "Oyoq kiyimlar",
    price: 490000,
    sizes: ["S", "M", "L", "XL"],
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 8,
    name: "Oq Kundalik Krossovka",
    category: "Oyoq kiyimlar",
    price: 460000,
    sizes: ["S", "M", "L", "XL"],
    image: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=600&q=80",
  },
];

// Application State
let activeCategory = "Barchasi";
const selectedSizes = {}; // { [productId]: "M" }
let cart = []; // [{ id, name, price, image, size, qty }]
let toastTimeout = null;

// DOM Elements
const userNameEl = document.getElementById("user-name");
const categoriesContainer = document.getElementById("categories-container");
const sectionTitleEl = document.getElementById("section-title");
const itemsCountEl = document.getElementById("items-count");
const productsGridEl = document.getElementById("products-grid");

const cartOpenBtn = document.getElementById("cart-open-btn");
const cartCloseBtn = document.getElementById("cart-close-btn");
const cartBadgeEl = document.getElementById("cart-badge");
const cartOverlayEl = document.getElementById("cart-overlay");
const cartSubtitleEl = document.getElementById("cart-subtitle");
const cartItemsListEl = document.getElementById("cart-items-list");
const cartDrawerFooterEl = document.getElementById("cart-drawer-footer");
const cartTotalValueEl = document.getElementById("cart-total-value");

const fallbackBarEl = document.getElementById("fallback-bar");
const fallbackCheckoutBtn = document.getElementById("fallback-checkout-btn");
const toastEl = document.getElementById("toast");

// Format numbers in UZS (e.g. 135 000 so‘m)
function formatPrice(amount) {
  return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " so‘m";
}

// Safe Haptic Feedback helper
function triggerHaptic(type = "light") {
  if (!tg || !tg.HapticFeedback) return;
  try {
    if (type === "success" || type === "warning" || type === "error") {
      tg.HapticFeedback.notificationOccurred(type);
    } else {
      tg.HapticFeedback.impactOccurred(type);
    }
  } catch (_) {
    // Ignore on unsupported clients
  }
}

// Toast message helper
function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.remove("hidden");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toastEl.classList.add("hidden");
  }, 2000);
}

// Initialize Telegram WebApp
function initTelegram() {
  if (!tg) return;

  try {
    tg.ready();
    tg.expand();

    if (tg.setHeaderColor) {
      tg.setHeaderColor("#F3F7FC");
    }
    if (tg.setBackgroundColor) {
      tg.setBackgroundColor("#F3F7FC");
    }

    const firstName = tg.initDataUnsafe?.user?.first_name;
    if (firstName) {
      userNameEl.textContent = firstName;
    }

    if (tg.MainButton) {
      tg.MainButton.setParams({
        color: "#2563EB",
        text_color: "#FFFFFF",
      });
      tg.MainButton.onClick(handleCheckout);
    }
  } catch (err) {
    console.warn("Telegram SDK init warning:", err);
  }
}

// Render product cards for the active category
function renderProducts() {
  const filtered =
    activeCategory === "Barchasi"
      ? PRODUCTS
      : PRODUCTS.filter((p) => p.category === activeCategory);

  sectionTitleEl.textContent =
    activeCategory === "Barchasi" ? "Barcha mahsulotlar" : activeCategory;
  itemsCountEl.textContent = `${filtered.length} ta mahsulot`;

  productsGridEl.innerHTML = filtered
    .map((product) => {
      const currentSize = selectedSizes[product.id] || product.sizes[1] || product.sizes[0];
      selectedSizes[product.id] = currentSize;

      const sizeButtonsHtml = product.sizes
        .map(
          (size) => `
          <button
            type="button"
            class="size-btn ${size === currentSize ? "active" : ""}"
            data-action="select-size"
            data-id="${product.id}"
            data-size="${size}"
          >${size}</button>
        `
        )
        .join("");

      return `
        <article class="product-card">
          <div class="product-image-wrap">
            <img
              src="${product.image}"
              alt="${product.name}"
              class="product-image"
              loading="lazy"
              onerror="this.onerror=null;this.src='${FALLBACK_SVG}'"
            />
            <span class="product-category-tag">${product.category}</span>
          </div>
          <div class="product-body">
            <h2 class="product-name">${product.name}</h2>
            <div class="product-price">${formatPrice(product.price)}</div>
            <div class="size-selector" aria-label="O‘lcham tanlash">
              ${sizeButtonsHtml}
            </div>
            <button
              type="button"
              class="add-to-cart-btn"
              data-action="add-to-cart"
              data-id="${product.id}"
            >
              Savatga qo‘shish
            </button>
          </div>
        </article>
      `;
    })
    .join("");
}

// Compute cart totals
function getCartTotals() {
  return cart.reduce(
    (acc, item) => {
      acc.totalQty += item.qty;
      acc.totalPrice += item.price * item.qty;
      return acc;
    },
    { totalQty: 0, totalPrice: 0 }
  );
}

// Update Cart UI, Badge, Telegram MainButton, and Browser Fallback Button
function updateCartUI() {
  const { totalQty, totalPrice } = getCartTotals();

  // Header badge
  if (totalQty > 0) {
    cartBadgeEl.textContent = totalQty;
    cartBadgeEl.classList.remove("hidden");
  } else {
    cartBadgeEl.classList.add("hidden");
  }

  cartSubtitleEl.textContent = `${totalQty} ta mahsulot`;
  cartTotalValueEl.textContent = formatPrice(totalPrice);

  // Render cart items
  if (cart.length === 0) {
    cartItemsListEl.innerHTML = `
      <div class="cart-empty">
        <div class="cart-empty-icon">🛍️</div>
        <p>Savatingiz hozircha bo‘sh.<br/>Yoqqan kiyimingizni qo‘shing!</p>
      </div>
    `;
    cartDrawerFooterEl.classList.add("hidden");
  } else {
    cartDrawerFooterEl.classList.remove("hidden");
    cartItemsListEl.innerHTML = cart
      .map(
        (item, index) => `
        <div class="cart-item">
          <img
            src="${item.image}"
            alt="${item.name}"
            class="cart-item-img"
            onerror="this.onerror=null;this.src='${FALLBACK_SVG}'"
          />
          <div class="cart-item-info">
            <div class="cart-item-name">${item.name}</div>
            <div class="cart-item-meta">O‘lcham: <strong>${item.size}</strong></div>
            <div class="cart-item-price">${formatPrice(item.price * item.qty)}</div>
          </div>
          <div class="cart-item-controls">
            <div class="qty-group">
              <button type="button" class="qty-btn" data-cart-action="dec" data-index="${index}" aria-label="Kamaytirish">−</button>
              <span class="qty-val">${item.qty}</span>
              <button type="button" class="qty-btn" data-cart-action="inc" data-index="${index}" aria-label="Oshirish">+</button>
            </div>
            <button type="button" class="remove-item-btn" data-cart-action="remove" data-index="${index}">O‘chirish</button>
          </div>
        </div>
      `
      )
      .join("");
  }

  // Update Telegram MainButton or Browser Fallback Button
  const btnText = `Buyurtmani tasdiqlash (${totalQty}) • ${formatPrice(totalPrice)}`;

  if (isInsideTelegram && tg && tg.MainButton) {
    fallbackBarEl.classList.add("hidden");
    if (totalQty > 0) {
      tg.MainButton.setText(btnText);
      tg.MainButton.show();
    } else {
      tg.MainButton.hide();
    }
  } else {
    // Fallback for regular browser testing
    if (totalQty > 0) {
      fallbackCheckoutBtn.textContent = btnText;
      fallbackBarEl.classList.remove("hidden");
    } else {
      fallbackBarEl.classList.add("hidden");
    }
  }
}

// Add product to cart
function addToCart(productId) {
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!product) return;

  const size = selectedSizes[productId] || product.sizes[0];
  const existing = cart.find((item) => item.id === productId && item.size === size);

  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      size,
      qty: 1,
    });
  }

  triggerHaptic("success");
  showToast(`${product.name} (${size}) savatga qo‘shildi`);
  updateCartUI();
}

// Send order data to Telegram Bot
function handleCheckout() {
  if (cart.length === 0) return;

  triggerHaptic("success");
  const { totalQty, totalPrice } = getCartTotals();

  const payload = {
    items: cart.map((item) => ({
      id: item.id,
      name: item.name,
      size: item.size,
      qty: item.qty,
      price: item.price,
      subtotal: item.price * item.qty,
    })),
    total_qty: totalQty,
    total_price: totalPrice,
    currency: "UZS",
  };

  const jsonPayload = JSON.stringify(payload);

  if (isInsideTelegram && tg) {
    tg.sendData(jsonPayload);
    tg.close();
  } else {
    // Browser fallback preview
    alert(
      "Brauzer test rejimi — Botga yuboriladigan JSON:\n\n" +
        JSON.stringify(payload, null, 2)
    );
  }
}

// Event Listeners
categoriesContainer.addEventListener("click", (e) => {
  const chip = e.target.closest(".category-chip");
  if (!chip) return;

  triggerHaptic("light");
  activeCategory = chip.dataset.category;

  document.querySelectorAll(".category-chip").forEach((el) => {
    el.classList.toggle("active", el === chip);
  });

  renderProducts();
});

productsGridEl.addEventListener("click", (e) => {
  const target = e.target.closest("[data-action]");
  if (!target) return;

  const action = target.dataset.action;
  const id = Number(target.dataset.id);

  if (action === "select-size") {
    triggerHaptic("light");
    selectedSizes[id] = target.dataset.size;

    const card = target.closest(".product-card");
    card.querySelectorAll(".size-btn").forEach((btn) => {
      btn.classList.toggle("active", btn === target);
    });
  } else if (action === "add-to-cart") {
    addToCart(id);
  }
});

cartOpenBtn.addEventListener("click", () => {
  triggerHaptic("light");
  cartOverlayEl.classList.remove("hidden");
  cartOverlayEl.setAttribute("aria-hidden", "false");
});

cartCloseBtn.addEventListener("click", () => {
  triggerHaptic("light");
  cartOverlayEl.classList.add("hidden");
  cartOverlayEl.setAttribute("aria-hidden", "true");
});

cartOverlayEl.addEventListener("click", (e) => {
  if (e.target === cartOverlayEl) {
    triggerHaptic("light");
    cartOverlayEl.classList.add("hidden");
    cartOverlayEl.setAttribute("aria-hidden", "true");
  }
});

cartItemsListEl.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-cart-action]");
  if (!btn) return;

  const action = btn.dataset.cartAction;
  const index = Number(btn.dataset.index);
  const item = cart[index];
  if (!item) return;

  triggerHaptic("light");

  if (action === "inc") {
    item.qty += 1;
  } else if (action === "dec") {
    if (item.qty > 1) {
      item.qty -= 1;
    } else {
      cart.splice(index, 1);
    }
  } else if (action === "remove") {
    cart.splice(index, 1);
  }

  updateCartUI();
});

fallbackCheckoutBtn.addEventListener("click", handleCheckout);

// Boot application
initTelegram();
renderProducts();
updateCartUI();
