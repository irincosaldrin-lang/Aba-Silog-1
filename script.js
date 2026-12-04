/* =========================================================
   Aba-Silog! — site logic
   Pages are switched with the URL hash (#home, #menu,
   #tapsilog, #location, #cart …) so it works on GitHub Pages.
   ========================================================= */

const MENU = [
  {
    id: "tapsilog",
    name: "Tapsilog",
    price: 110,
    short: "Marinated beef tapa, garlic rice, fried egg",
    long: "Savory marinated beef tapa, seared until caramelized at the edges. Served with fragrant garlic rice and a sunny-side-up egg.",
    img: "images/tapsilog.jpg",
    bestseller: true
  },
  {
    id: "tocilog",
    name: "Tocilog",
    price: 125,
    short: "Sweet cured pork tocino, garlic rice, egg",
    long: "Sweet cured pork tocino with sticky, caramelized edges. Served with garlic rice and a sunny-side-up egg.",
    img: "images/tocilog.jpg",
    bestseller: true
  },
  {
    id: "longsilog",
    name: "Longsilog",
    price: 110,
    short: "Pork longganisa (3 pcs), garlic rice, egg",
    long: "Three juicy pork longganisa sausages, browned and served with garlic rice and a sunny-side-up egg.",
    img: "images/longsilog.jpg",
    bestseller: true
  },
  {
    id: "bangsilog",
    name: "Bangsilog",
    price: 100,
    short: "Boneless bangus (milkfish), garlic rice, egg",
    long: "Golden, crisp boneless bangus (milkfish) served with garlic rice and a sunny-side-up egg.",
    img: "images/bangsilog.jpg",
    bestseller: false
  },
  {
    id: "hotsilog",
    name: "Hotsilog",
    price: 95,
    short: "Hotdog, garlic rice, egg",
    long: "Classic Filipino breakfast hotdog, lightly seared and served with garlic rice and a sunny-side-up egg.",
    img: "images/hotsilog.jpg",
    bestseller: false
  }
];

const STORAGE_KEY = "abaSilogCart";
const MAX_QTY = 50;
const peso = (n) => "₱" + n.toLocaleString("en-PH");
const findItem = (id) => MENU.find((m) => m.id === id);

/* ---------------- Cart state ---------------- */
let cart = loadCart();
let lastOrder = null;

function loadCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const data = raw ? JSON.parse(raw) : [];
    // keep only valid items
    return Array.isArray(data)
      ? data.filter((l) => findItem(l.id) && l.qty > 0).map((l) => ({ id: l.id, qty: Math.min(l.qty, MAX_QTY) }))
      : [];
  } catch (e) {
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  } catch (e) {
    /* storage unavailable — cart still works for this visit */
  }
}

function cartCount() {
  return cart.reduce((sum, l) => sum + l.qty, 0);
}

function cartSubtotal() {
  return cart.reduce((sum, l) => sum + findItem(l.id).price * l.qty, 0);
}

function addToCart(id, qty = 1) {
  const line = cart.find((l) => l.id === id);
  if (line) line.qty = Math.min(line.qty + qty, MAX_QTY);
  else cart.push({ id, qty: Math.min(qty, MAX_QTY) });
  saveCart();
  updateBadges(true);
  showToast(`${findItem(id).name} added to cart!`);
}

function setQty(id, qty) {
  const line = cart.find((l) => l.id === id);
  if (!line) return;
  line.qty = Math.max(1, Math.min(qty, MAX_QTY));
  saveCart();
  updateBadges();
  renderCart();
}

function removeFromCart(id) {
  cart = cart.filter((l) => l.id !== id);
  saveCart();
  updateBadges();
  renderCart();
}

function clearCart() {
  cart = [];
  saveCart();
  updateBadges();
}

/* ---------------- UI helpers ---------------- */
function updateBadges(animate = false) {
  const count = cartCount();
  document.querySelectorAll("[data-cart-count]").forEach((el) => {
    el.textContent = count > 99 ? "99+" : count;
    el.classList.toggle("zero", count === 0);
    if (animate) {
      el.classList.remove("bump");
      void el.offsetWidth; // restart animation
      el.classList.add("bump");
    }
  });
}

let toastTimer;
function showToast(message) {
  const toast = document.getElementById("toast");
  document.getElementById("toast-text").textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}

function menuCard(item, { quickAdd = true } = {}) {
  const actions = quickAdd
    ? `<a href="#${item.id}" class="btn btn-outline">View</a>
       <button type="button" class="btn btn-primary" data-add="${item.id}">+ Add to Cart</button>`
    : `<a href="#${item.id}" class="btn btn-outline btn-block">View dish <span aria-hidden="true">→</span></a>`;
  return `
    <article class="card menu-card">
      <a href="#${item.id}" class="thumb" tabindex="-1" aria-hidden="true">
        <img src="${item.img}" alt="" loading="lazy" />
      </a>
      <div class="body">
        <div class="title-row">
          <h3><a href="#${item.id}">${item.name}</a></h3>
          <span class="price">${peso(item.price)}</span>
        </div>
        <p class="desc">${item.short}</p>
        <div class="actions">${actions}</div>
      </div>
    </article>`;
}

/* ---------------- Renderers ---------------- */
function renderMenus() {
  document.getElementById("bestsellers").innerHTML = MENU.filter((m) => m.bestseller)
    .map((m) => menuCard(m, { quickAdd: false }))
    .join("");
  document.getElementById("menu-grid").innerHTML = MENU.map((m) => menuCard(m)).join("");
}

let currentProduct = null;
function renderProduct(item) {
  currentProduct = item;
  const img = document.getElementById("p-img");
  img.src = item.img;
  img.alt = `${item.name}: ${item.short}`;
  document.getElementById("p-name").textContent = item.name;
  document.getElementById("p-desc").textContent = item.long;
  document.getElementById("p-price").textContent = peso(item.price);
  const qty = document.getElementById("p-qty");
  qty.value = 1;
  syncStepper(qty);
  document.title = `${item.name} | Aba-Silog!`;
}

function renderCart() {
  const filled = document.getElementById("cart-filled");
  const empty = document.getElementById("cart-empty");
  const hasItems = cart.length > 0;
  filled.style.display = hasItems ? "" : "none";
  empty.style.display = hasItems ? "none" : "";
  if (!hasItems) return;

  document.getElementById("cart-list").innerHTML = cart
    .map((line) => {
      const item = findItem(line.id);
      return `
      <li class="cart-item" data-line="${item.id}">
        <a href="#${item.id}"><img src="${item.img}" alt="${item.name}" /></a>
        <div>
          <div class="ci-name">${item.name}</div>
          <div class="ci-unit">${peso(item.price)} each</div>
          <div class="ci-controls">
            <div class="stepper sm">
              <button type="button" class="step-btn" data-cart-step="-1" aria-label="Decrease ${item.name}" ${line.qty <= 1 ? "disabled" : ""}>−</button>
              <input type="number" min="1" max="${MAX_QTY}" value="${line.qty}" inputmode="numeric" aria-label="${item.name} quantity" data-cart-qty />
              <button type="button" class="step-btn" data-cart-step="1" aria-label="Increase ${item.name}" ${line.qty >= MAX_QTY ? "disabled" : ""}>+</button>
            </div>
            <button type="button" class="remove-btn" data-remove>Remove</button>
          </div>
        </div>
        <div class="ci-total">${peso(item.price * line.qty)}</div>
      </li>`;
    })
    .join("");

  const subtotal = cartSubtotal();
  document.querySelector("[data-subtotal]").textContent = peso(subtotal);
  document.querySelector("[data-total]").textContent = peso(subtotal);
}

function renderReceipt(order) {
  const box = document.getElementById("receipt");
  if (!order) { box.innerHTML = ""; return; }
  const rows = order.items
    .map((l) => `<div class="r-row"><span>${l.qty} × ${l.name}</span><span>${peso(l.price * l.qty)}</span></div>`)
    .join("");
  box.innerHTML = `
    ${rows}
    <div class="r-row r-total"><span>Total (Cash on Delivery)</span><span>${peso(order.total)}</span></div>
    <div class="r-meta">Order #${order.ref} • Delivering to ${escapeHTML(order.address)}</div>`;
}

function escapeHTML(str) {
  return str.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/* ---------------- Router ---------------- */
const PAGES = ["home", "menu", "location", "cart", "success"];
const TITLES = {
  home: "Aba-Silog! | Sarap ng Umaga, Silog ang Simula!",
  menu: "Order Now | Aba-Silog!",
  location: "Location | Aba-Silog!",
  cart: "Your Cart | Aba-Silog!",
  success: "Order Confirmed | Aba-Silog!"
};

function route() {
  let key = (location.hash || "#home").slice(1).toLowerCase();
  const product = findItem(key);

  if (!product && !PAGES.includes(key)) key = "home";
  if (key === "success" && !lastOrder) key = "home";

  const pageName = product ? "product" : key;
  document.querySelectorAll(".page").forEach((p) => p.classList.toggle("active", p.dataset.page === pageName));

  // highlight nav (product pages belong to "Order Now")
  const navKey = product ? "menu" : key === "success" ? "cart" : key;
  document.querySelectorAll("[data-nav]").forEach((a) => {
    const on = a.dataset.nav === navKey;
    a.classList.toggle("active", on);
    if (on) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });

  if (product) renderProduct(product);
  else document.title = TITLES[key];

  if (key === "cart") renderCart();
  if (key !== "success") renderReceipt(null);

  window.scrollTo(0, 0);
}

/* ---------------- Stepper (product page) ---------------- */
function syncStepper(input) {
  const wrap = input.closest("[data-stepper]");
  const v = parseInt(input.value, 10) || 1;
  wrap.querySelector('[data-step="-1"]').disabled = v <= 1;
  wrap.querySelector('[data-step="1"]').disabled = v >= MAX_QTY;
}

function clampQty(v) {
  const n = parseInt(v, 10);
  if (isNaN(n)) return 1;
  return Math.max(1, Math.min(n, MAX_QTY));
}

/* ---------------- Checkout validation ---------------- */
function setError(id, message) {
  const field = document.getElementById(id).closest(".field");
  field.classList.toggle("invalid", !!message);
  field.querySelector(".error").textContent = message || "";
}

function validate(form) {
  const name = form.name.value.trim();
  const phone = form.phone.value.replace(/[\s-]/g, "");
  const address = form.address.value.trim();
  let firstBad = null;

  const checks = [
    ["f-name", name.length >= 2 ? "" : "Please enter your full name."],
    ["f-phone", /^09\d{9}$/.test(phone) ? "" : "Enter an 11-digit mobile number starting with 09."],
    ["f-address", address.length >= 5 ? "" : "Please enter your complete address."]
  ];
  checks.forEach(([id, msg]) => {
    setError(id, msg);
    if (msg && !firstBad) firstBad = id;
  });

  if (firstBad) document.getElementById(firstBad).focus();
  return !firstBad;
}

/* ---------------- Events ---------------- */
document.addEventListener("click", (e) => {
  // quick add from menu cards
  const addBtn = e.target.closest("[data-add]");
  if (addBtn) {
    addToCart(addBtn.dataset.add, 1);
    return;
  }

  // product page stepper
  const step = e.target.closest("[data-step]");
  if (step) {
    const input = document.getElementById("p-qty");
    input.value = clampQty((parseInt(input.value, 10) || 1) + Number(step.dataset.step));
    syncStepper(input);
    return;
  }

  // cart stepper / remove
  const line = e.target.closest("[data-line]");
  if (line) {
    const id = line.dataset.line;
    const cartStep = e.target.closest("[data-cart-step]");
    if (cartStep) {
      const current = cart.find((l) => l.id === id).qty;
      setQty(id, current + Number(cartStep.dataset.cartStep));
    } else if (e.target.closest("[data-remove]")) {
      removeFromCart(id);
      showToast(`${findItem(id).name} removed`);
    }
  }
});

document.getElementById("p-add").addEventListener("click", () => {
  if (!currentProduct) return;
  const input = document.getElementById("p-qty");
  const qty = clampQty(input.value);
  addToCart(currentProduct.id, qty);
  input.value = 1;
  syncStepper(input);
});

document.getElementById("p-qty").addEventListener("change", (e) => {
  e.target.value = clampQty(e.target.value);
  syncStepper(e.target);
});

document.getElementById("cart-list").addEventListener("change", (e) => {
  if (!e.target.matches("[data-cart-qty]")) return;
  setQty(e.target.closest("[data-line]").dataset.line, clampQty(e.target.value));
});

// clear field errors as the customer types
document.getElementById("checkout-form").addEventListener("input", (e) => {
  const field = e.target.closest(".field");
  if (field && field.classList.contains("invalid")) setError(e.target.id, "");
});

document.getElementById("checkout-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const form = e.target;
  if (!cart.length) return;
  if (!validate(form)) return;

  lastOrder = {
    ref: "AS" + Date.now().toString().slice(-6),
    items: cart.map((l) => {
      const item = findItem(l.id);
      return { name: item.name, price: item.price, qty: l.qty };
    }),
    total: cartSubtotal(),
    name: form.name.value.trim(),
    phone: form.phone.value.trim(),
    address: form.address.value.trim(),
    landmark: form.landmark.value.trim(),
    notes: form.notes.value.trim(),
    payment: "Cash on Delivery"
  };

  // NOTE: This is where you would send `lastOrder` to your email,
  // Google Sheet, or database so the store actually receives it.
  console.log("New Aba-Silog! order:", lastOrder);

  clearCart();
  form.reset();
  renderReceipt(lastOrder);
  location.hash = "#success";
});

// keep cart in sync if it's open in another tab
window.addEventListener("storage", (e) => {
  if (e.key !== STORAGE_KEY) return;
  cart = loadCart();
  updateBadges();
  if (location.hash === "#cart") renderCart();
});

window.addEventListener("hashchange", () => {
  route();
  if (location.hash === "#success") renderReceipt(lastOrder);
});

/* ---------------- Init ---------------- */
document.getElementById("year").textContent = new Date().getFullYear();
renderMenus();
updateBadges();
route();
