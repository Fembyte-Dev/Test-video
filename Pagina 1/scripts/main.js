const menuItems = [
  { id: 1, name: "Monster Energy Latte", price: 5.99, desc: "Recarga tu kernel con esta fusión letal de espresso y Monster. Ideal para sesiones de código hasta las 3 AM.", emoji: "🧋" },
  { id: 2, name: "UwU Matcha", price: 4.99, desc: "Matcha ceremonial batido a mano con leche de avena. Cada sorbo es un `uwu` en la terminal.", emoji: "🍵" },
  { id: 3, name: "Code-Fuel Espresso", price: 3.49, desc: "Doble shot de espresso italiano. El combustible oficial para debuggear cualquier bug.", emoji: "☕" },
  { id: 4, name: "Byte-Sized Croissant", price: 2.99, desc: "Hojaldrado, dorado, perfecto. Como un snippet bien escrito, pero más crujiente.", emoji: "🥐" },
  { id: 5, name: "Stack Overflow Smoothie", price: 5.49, desc: "Mango, maracuyá y un shot de confianza. Para cuando StackOverflow tiene la respuesta.", emoji: "🥭" },
  { id: 6, name: "Pull Request Pastry", price: 3.99, desc: "Merge de frambuesa y chocolate blanco. Aprobado sin conflicts.", emoji: "🥮" },
];

const cart = [];

const $ = (id) => document.getElementById(id);
const $$ = (sel) => document.querySelectorAll(sel);

const els = {
  menuGrid: $("menu-grid"),
  cartBadge: $("cart-badge"),
  cartToggle: $("cart-toggle"),
  cartClose: $("cart-close"),
  cartOverlay: $("cart-overlay"),
  cart: $("cart"),
  cartItems: $("cart-items"),
  cartTotal: $("cart-total"),
  cartCheckout: $("cart-checkout"),
  cartClear: $("cart-clear"),
  paymentOverlay: $("payment-overlay"),
  payment: $("payment"),
  paymentForm: $("payment-form"),
  paymentSubmit: $("payment-submit"),
  paymentAmount: $("payment-amount"),
  paymentBack: $("payment-back"),
  paymentSuccess: $("payment-success"),
  cardNumber: $("card-number"),
  cardExpiry: $("card-expiry"),
  cardCvv: $("card-cvv"),
  cardName: $("card-name"),
  cardNumberDisplay: $("card-number-display"),
  cardExpiryDisplay: $("card-expiry-display"),
  cardNameDisplay: $("card-name-display"),
};

function renderMenu() {
  els.menuGrid.innerHTML = menuItems.map((item) => `
    <article class="menu__card" data-id="${item.id}">
      <div class="menu__card-emoji">${item.emoji}</div>
      <h3 class="menu__card-title">${item.name}</h3>
      <p class="menu__card-desc">${item.desc}</p>
      <div class="menu__card-footer">
        <span class="menu__card-price">$${item.price.toFixed(2)}</span>
        <button class="menu__card-btn" data-id="${item.id}">Añadir al carrito</button>
      </div>
    </article>
  `).join("");
}

function getTotal() {
  return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

function getItemCount() {
  return cart.reduce((sum, item) => sum + item.quantity, 0);
}

function updateCartBadge() {
  const count = getItemCount();
  els.cartBadge.textContent = count;
  els.cartBadge.dataset.count = count;
}

function renderCart() {
  if (cart.length === 0) {
    els.cartItems.innerHTML = '<p class="cart__empty">Tu carrito está vacío ☕</p>';
    els.cartTotal.textContent = "$0.00";
    els.cartCheckout.disabled = true;
    return;
  }

  els.cartItems.innerHTML = cart.map((item) => `
    <div class="cart__item" data-id="${item.id}">
      <span class="cart__item-emoji">${item.emoji}</span>
      <div class="cart__item-info">
        <span class="cart__item-name">${item.name}</span>
        <span class="cart__item-price">$${(item.price * item.quantity).toFixed(2)}</span>
      </div>
      <div class="cart__item-qty">
        <button class="cart__qty-btn" data-id="${item.id}" data-action="dec">−</button>
        <span>${item.quantity}</span>
        <button class="cart__qty-btn" data-id="${item.id}" data-action="inc">+</button>
      </div>
      <button class="cart__item-remove" data-id="${item.id}">✕</button>
    </div>
  `).join("");

  els.cartTotal.textContent = `$${getTotal().toFixed(2)}`;
  els.cartCheckout.disabled = false;
}

function addToCart(id) {
  const existing = cart.find((i) => i.id === id);
  if (existing) {
    existing.quantity++;
  } else {
    const item = menuItems.find((i) => i.id === id);
    if (!item) return;
    cart.push({ ...item, quantity: 1 });
  }
  updateCartBadge();
  renderCart();
}

function removeFromCart(id, all) {
  const idx = cart.findIndex((i) => i.id === id);
  if (idx === -1) return;
  if (!all && cart[idx].quantity > 1) {
    cart[idx].quantity--;
  } else {
    cart.splice(idx, 1);
  }
  updateCartBadge();
  renderCart();
}

function clearCart() {
  cart.length = 0;
  updateCartBadge();
  renderCart();
}

function openCart() {
  els.cartOverlay.classList.add("open");
  els.cart.classList.add("open");
  document.body.style.overflow = "hidden";
}

function closeCart() {
  els.cartOverlay.classList.remove("open");
  els.cart.classList.remove("open");
  document.body.style.overflow = "";
}

function openPayment() {
  els.paymentOverlay.classList.add("open");
  els.payment.classList.add("open");
  document.body.style.overflow = "hidden";
  els.paymentAmount.textContent = `$${getTotal().toFixed(2)}`;
  els.paymentForm.reset();
  els.paymentForm.style.display = "";
  els.paymentSuccess.classList.remove("show");
  els.paymentSubmit.classList.remove("loading");
  els.paymentSubmit.querySelector(".payment__submit-text").style.display = "";
  els.cardNumberDisplay.textContent = "••••  ••••  ••••  ••••";
  els.cardExpiryDisplay.textContent = "MM/AA";
  els.cardNameDisplay.textContent = "TU NOMBRE";
  $$(".payment__field input").forEach((inp) => inp.classList.remove("error"));
}

function closePayment() {
  els.paymentOverlay.classList.remove("open");
  els.payment.classList.remove("open");
  document.body.style.overflow = "";
}

function formatCardNumber(val) {
  return val.replace(/\D/g, "").replace(/(.{4})/g, "$1 ").trim().slice(0, 19);
}

function formatExpiry(val) {
  const digits = val.replace(/\D/g, "").slice(0, 4);
  if (digits.length > 2) return digits.slice(0, 2) + "/" + digits.slice(2);
  return digits;
}

function updateCardPreview() {
  const raw = els.cardNumber.value.replace(/\s/g, "");
  const spaced = raw.replace(/(.{4})/g, "$1 ").trim();
  els.cardNumberDisplay.textContent = spaced || "••••  ••••  ••••  ••••";

  els.cardExpiryDisplay.textContent = els.cardExpiry.value || "MM/AA";

  els.cardNameDisplay.textContent = els.cardName.value.toUpperCase() || "TU NOMBRE";
}

function validatePaymentForm() {
  let valid = true;
  $$(".payment__field input").forEach((inp) => inp.classList.remove("error"));

  const cardNum = els.cardNumber.value.replace(/\s/g, "");
  if (cardNum.length < 13 || cardNum.length > 16 || /[^\d]/.test(cardNum)) {
    els.cardNumber.classList.add("error");
    valid = false;
  }

  const expiry = els.cardExpiry.value;
  if (!/^\d{2}\/\d{2}$/.test(expiry)) {
    els.cardExpiry.classList.add("error");
    valid = false;
  } else {
    const [mm, yy] = expiry.split("/").map(Number);
    if (mm < 1 || mm > 12) {
      els.cardExpiry.classList.add("error");
      valid = false;
    }
  }

  const cvv = els.cardCvv.value.replace(/\D/g, "");
  if (cvv.length < 3) {
    els.cardCvv.classList.add("error");
    valid = false;
  }

  if (els.cardName.value.trim().length < 2) {
    els.cardName.classList.add("error");
    valid = false;
  }

  return valid;
}

function simulatePayment(e) {
  e.preventDefault();
  if (!validatePaymentForm()) return;

  els.paymentSubmit.classList.add("loading");

  setTimeout(() => {
    els.paymentForm.style.display = "none";
    els.paymentSubmit.classList.remove("loading");
    els.paymentSuccess.classList.add("show");

    setTimeout(() => {
      closePayment();
      clearCart();
      closeCart();
    }, 2000);
  }, 2000);
}

function handleMenuClick(e) {
  const btn = e.target.closest(".menu__card-btn");
  if (!btn) return;
  const id = parseInt(btn.dataset.id, 10);
  addToCart(id);
  btn.textContent = "✓ Added!";
  btn.classList.add("added");
  setTimeout(() => {
    btn.textContent = "Añadir al carrito";
    btn.classList.remove("added");
  }, 1200);
}

function handleCartClick(e) {
  const remove = e.target.closest(".cart__item-remove");
  if (remove) {
    removeFromCart(parseInt(remove.dataset.id, 10), true);
    return;
  }

  const qty = e.target.closest(".cart__qty-btn");
  if (!qty) return;
  const id = parseInt(qty.dataset.id, 10);
  if (qty.dataset.action === "inc") {
    addToCart(id);
  } else {
    removeFromCart(id, false);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  renderMenu();
  els.menuGrid.addEventListener("click", handleMenuClick);
  els.cartToggle.addEventListener("click", openCart);
  els.cartClose.addEventListener("click", closeCart);
  els.cartOverlay.addEventListener("click", closeCart);
  els.cartItems.addEventListener("click", handleCartClick);
  els.cartClear.addEventListener("click", clearCart);
  els.cartCheckout.addEventListener("click", () => { closeCart(); openPayment(); });
  els.paymentBack.addEventListener("click", () => { closePayment(); openCart(); });
  els.paymentOverlay.addEventListener("click", closePayment);
  els.paymentForm.addEventListener("submit", simulatePayment);
  els.cardNumber.addEventListener("input", updateCardPreview);
  els.cardExpiry.addEventListener("input", function () {
    this.value = formatExpiry(this.value);
    updateCardPreview();
  });
  els.cardName.addEventListener("input", updateCardPreview);
});
