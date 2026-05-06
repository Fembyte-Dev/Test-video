/* ===== The Binary Brew - Cart System ===== */

const cart = [];

const menuItems = [
  { id: 1, name: 'Monster Energy Latte', emoji: '⚡', price: 5.99, tag: 'TOP SELLER', desc: 'Un boost de cafeína que haría llorar a tu CPU. Doble shot de espresso con un toque de energía pura.' },
  { id: 2, name: 'UwU Matcha', emoji: '🍵', price: 4.99, tag: 'KAWAII PICK', desc: 'Matcha ceremonial con leche de avena y arte latte en forma de carita UwU. Demasiado cute para debuggear.' },
  { id: 3, name: 'Code-Fuel Espresso', emoji: '☕', price: 3.99, tag: 'DEV ESSENTIAL', desc: 'Espresso triple con cero azúcar y máximo rendimiento. Compilación instantánea garantizada.' },
  { id: 4, name: 'Pastel Cloud Frappé', emoji: '🌸', price: 6.49, tag: 'AESTHETIC', desc: 'Frappé de fresa y vainilla con crema rosa. Cada sorbo es como hacer merge a producción sin conflictos.' },
  { id: 5, name: 'Sudo Chocolate', emoji: '🍫', price: 5.49, tag: 'PREMIUM', desc: 'Chocolate caliente con privilegios de root. Tres capas de cacao belga que ejecutan felicidad sin permisos.' },
  { id: 6, name: 'Null Pointer Tea', emoji: '🫧', price: 3.49, tag: 'CHILL MODE', desc: 'Té de burbujas con perlas de tapioca. Tan suave que tu estrés retorna null. Zero exceptions.' }
];

// --- DOM Refs ---
const cartCountEl = document.getElementById('cart-count');
const cartBtn = document.getElementById('cart-btn');
const cartOverlay = document.getElementById('cart-overlay');
const cartSidebar = document.getElementById('cart-sidebar');
const cartItemsEl = document.getElementById('cart-items');
const cartTotalEl = document.getElementById('cart-total');
const toastEl = document.getElementById('toast');
const menuGrid = document.getElementById('menu-grid');
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('nav-links');
const navbar = document.getElementById('navbar');

// --- Render Menu ---
function renderMenu() {
  menuGrid.innerHTML = menuItems.map(item => `
    <div class="menu-card fade-in" id="card-${item.id}">
      <span class="card-emoji">${item.emoji}</span>
      <span class="card-tag">${item.tag}</span>
      <h3>${item.name}</h3>
      <p class="card-desc">${item.desc}</p>
      <div class="card-footer">
        <span class="card-price">$${item.price.toFixed(2)}</span>
        <button class="add-btn" data-id="${item.id}" onclick="addToCart(${item.id})">
          Añadir +
        </button>
      </div>
    </div>
  `).join('');
}

// --- Cart Logic ---
function addToCart(id) {
  const item = menuItems.find(i => i.id === id);
  const existing = cart.find(i => i.id === id);

  if (existing) {
    existing.qty++;
  } else {
    cart.push({ ...item, qty: 1 });
  }

  updateCartUI();
  showToast(`${item.emoji} ${item.name} añadido al carrito!`);
  animateButton(id);
}

function removeFromCart(id) {
  const idx = cart.findIndex(i => i.id === id);
  if (idx !== -1) {
    if (cart[idx].qty > 1) {
      cart[idx].qty--;
    } else {
      cart.splice(idx, 1);
    }
  }
  updateCartUI();
}

function increaseQty(id) {
  const item = cart.find(i => i.id === id);
  if (item) {
    item.qty++;
    updateCartUI();
  }
}

function updateCartUI() {
  const totalItems = cart.reduce((sum, i) => sum + i.qty, 0);
  const totalPrice = cart.reduce((sum, i) => sum + i.price * i.qty, 0);

  // Update counter
  cartCountEl.textContent = totalItems;
  cartCountEl.classList.remove('bump');
  void cartCountEl.offsetWidth; // trigger reflow
  cartCountEl.classList.add('bump');

  // Update total
  cartTotalEl.textContent = `$${totalPrice.toFixed(2)}`;

  // Render items
  if (cart.length === 0) {
    cartItemsEl.innerHTML = `
      <div class="cart-empty">
        <span>🛒</span>
        <p>Tu carrito está vacío...<br>¡Hora de compilar unos cafés!</p>
      </div>
    `;
  } else {
    cartItemsEl.innerHTML = cart.map(item => `
      <div class="cart-item">
        <span class="cart-item-emoji">${item.emoji}</span>
        <div class="cart-item-info">
          <h4>${item.name}</h4>
          <p>$${item.price.toFixed(2)} c/u</p>
        </div>
        <div class="cart-item-controls">
          <button class="qty-btn" onclick="removeFromCart(${item.id})">−</button>
          <span class="qty-count">${item.qty}</span>
          <button class="qty-btn" onclick="increaseQty(${item.id})">+</button>
        </div>
      </div>
    `).join('');
  }
}

function animateButton(id) {
  const btn = document.querySelector(`[data-id="${id}"]`);
  if (btn) {
    btn.textContent = '✓ Añadido';
    btn.classList.add('added');
    setTimeout(() => {
      btn.textContent = 'Añadir +';
      btn.classList.remove('added');
    }, 1200);
  }
}

// --- Toast ---
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  setTimeout(() => toastEl.classList.remove('show'), 2500);
}

// --- Cart Sidebar ---
function openCart() {
  cartOverlay.classList.add('open');
  cartSidebar.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  cartOverlay.classList.remove('open');
  cartSidebar.classList.remove('open');
  document.body.style.overflow = '';
}

cartBtn.addEventListener('click', openCart);
cartOverlay.addEventListener('click', closeCart);
document.getElementById('cart-close').addEventListener('click', closeCart);

// --- Mobile Nav ---
hamburger.addEventListener('click', () => {
  navLinks.classList.toggle('active');
});

// Close mobile nav on link click
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => navLinks.classList.remove('active'));
});

// --- Navbar scroll effect ---
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 50);
});

// --- Scroll reveal (Intersection Observer) ---
function initScrollReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));
}

// --- Floating emojis ---
function initFloatingEmojis() {
  const container = document.getElementById('floating-emojis');
  const emojis = ['☕', '🍵', '✨', '💖', '🌸', '⚡', '🫧', '🍫'];
  
  for (let i = 0; i < 12; i++) {
    const span = document.createElement('span');
    span.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    span.style.left = Math.random() * 100 + '%';
    span.style.animationDelay = Math.random() * 8 + 's';
    span.style.animationDuration = (6 + Math.random() * 6) + 's';
    span.style.fontSize = (1.2 + Math.random() * 1.5) + 'rem';
    container.appendChild(span);
  }
}

// --- Checkout ---
document.getElementById('checkout-btn').addEventListener('click', () => {
  if (cart.length === 0) {
    showToast('🛒 ¡Primero añade algo al carrito!');
    return;
  }
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  showToast(`✅ ¡Pedido compilado! Total: $${total.toFixed(2)} — ¡Desplegando café! 🚀`);
  cart.length = 0;
  updateCartUI();
  closeCart();
});

// --- Init ---
document.addEventListener('DOMContentLoaded', () => {
  renderMenu();
  updateCartUI();
  initFloatingEmojis();
  setTimeout(initScrollReveal, 100);
});
