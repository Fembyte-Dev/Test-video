(function () {
  'use strict';

  const menuData = {
    1: { name: 'Monster Energy Latte', price: 5.99, icon: '\u26A1' },
    2: { name: 'UwU Matcha', price: 4.99, icon: '\uD83C\uDF75' },
    3: { name: 'Code-Fuel Espresso', price: 3.99, icon: '\u2615' },
    4: { name: 'Binary Brew Cold Brew', price: 5.49, icon: '\uD83E\uDDCA' },
    5: { name: 'Stack Overflow Chai', price: 4.49, icon: '\uD83C\uDF36\uFE0F' },
  };

  const cart = {};
  let cartOpen = false;

  const cartBtn = document.getElementById('cartBtn');
  const cartBadge = document.getElementById('cartBadge');
  const cartDropdown = document.getElementById('cartDropdown');
  const cartItems = document.getElementById('cartItems');
  const cartTotal = document.getElementById('cartTotal');

  function updateCart() {
    const entries = Object.entries(cart);
    const totalItems = entries.reduce((sum, [, item]) => sum + item.qty, 0);

    cartBadge.textContent = totalItems;
    cartBadge.classList.remove('bounce');
    void cartBadge.offsetWidth;
    if (totalItems > 0) cartBadge.classList.add('bounce');

    if (entries.length === 0) {
      cartItems.innerHTML = `
        <div class="cart-empty">
          <span class="cart-empty-icon">(⋆﹏⋆)</span>
          <p>Tu carrito está vacío...</p>
          <p class="cart-empty-sub">¡Agrega algo rico! ☕</p>
        </div>
      `;
      cartTotal.textContent = '$0.00';
      return;
    }

    let html = '';
    let totalPrice = 0;

    entries.forEach(([id, item]) => {
      const subtotal = item.price * item.qty;
      totalPrice += subtotal;
      html += `
        <div class="cart-item">
          <span class="cart-item-icon">${item.icon}</span>
          <div class="cart-item-info">
            <div class="cart-item-name">${item.name}</div>
            <div class="cart-item-price">$${item.price.toFixed(2)}</div>
          </div>
          <div class="cart-item-qty">
            <button class="cart-qty-btn" data-id="${id}" data-action="decr">−</button>
            <span>${item.qty}</span>
            <button class="cart-qty-btn" data-id="${id}" data-action="incr">+</button>
          </div>
          <button class="cart-item-remove" data-id="${id}" aria-label="Eliminar">&times;</button>
        </div>
      `;
    });

    cartItems.innerHTML = html;
    cartTotal.textContent = `$${totalPrice.toFixed(2)}`;

    cartItems.querySelectorAll('[data-action]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.dataset.id;
        if (btn.dataset.action === 'incr') {
          addToCart(id);
        } else {
          removeFromCart(id, false);
        }
      });
    });

    cartItems.querySelectorAll('.cart-item-remove').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        removeFromCart(btn.dataset.id, true);
      });
    });
  }

  function addToCart(id) {
    if (!menuData[id]) return;
    if (!cart[id]) {
      cart[id] = { ...menuData[id], qty: 0 };
    }
    cart[id].qty += 1;
    updateCart();

    const btn = document.querySelector(`.add-btn[data-id="${id}"]`);
    if (btn) {
      btn.classList.add('added');
      const orig = btn.textContent;
      btn.textContent = '✓ Listo';
      setTimeout(() => {
        btn.textContent = orig;
        btn.classList.remove('added');
      }, 800);
    }
  }

  function removeFromCart(id, all) {
    if (!cart[id]) return;
    if (all) {
      delete cart[id];
    } else {
      cart[id].qty -= 1;
      if (cart[id].qty <= 0) delete cart[id];
    }
    updateCart();
  }

  function toggleCart(e) {
    e.stopPropagation();
    cartOpen = !cartOpen;
    cartDropdown.classList.toggle('active', cartOpen);
  }

  function closeCart() {
    cartOpen = false;
    cartDropdown.classList.remove('active');
  }

  document.addEventListener('click', (e) => {
    if (cartOpen && !cartDropdown.contains(e.target) && e.target !== cartBtn) {
      closeCart();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && cartOpen) closeCart();
  });

  document.querySelectorAll('.add-btn').forEach((btn) => {
    btn.addEventListener('click', () => addToCart(btn.dataset.id));
  });

  cartBtn.addEventListener('click', toggleCart);

  // --- Header scroll effect ---
  const header = document.getElementById('header');
  let lastScroll = 0;
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    header.classList.toggle('scrolled', y > 50);
    lastScroll = y;
  }, { passive: true });

  // --- Scroll Reveal ---
  const revealCards = document.querySelectorAll('.menu-card');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
    );
    revealCards.forEach((card) => observer.observe(card));
  } else {
    revealCards.forEach((card) => card.classList.add('revealed'));
  }

  // --- Code Rain ---
  const canvas = document.getElementById('codeRain');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let W, H;

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      W = canvas.width = rect.width;
      H = canvas.height = rect.height;
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });

    const symbols = [
      '<', '/', '>', '{', '}', ';', ':', '(', ')',
      '[', ']', '=', '!', '0', '1', '*', '#', 'const',
      'let', '=>', 'if', 'else', 'fn', 'void',
    ];

    const colorBases = [
      [255, 107, 157],
      [137, 207, 240],
      [232, 213, 245],
      [255, 181, 194],
      [0, 212, 255],
      [216, 180, 240],
    ];

    const particles = [];
    const MAX = 55;

    function createParticle(randomY) {
      const base = colorBases[Math.floor(Math.random() * colorBases.length)];
      return {
        x: Math.random() * W,
        y: randomY ? Math.random() * H : -(20 + Math.random() * 60),
        speed: 0.3 + Math.random() * 1.2,
        symbol: symbols[Math.floor(Math.random() * symbols.length)],
        opacity: 0.08 + Math.random() * 0.18,
        r: base[0], g: base[1], b: base[2],
        size: 11 + Math.random() * 15,
      };
    }

    for (let i = 0; i < MAX; i++) {
      particles.push(createParticle(true));
    }

    let raf;

    function draw() {
      ctx.clearRect(0, 0, W, H);
      particles.forEach((p) => {
        p.y += p.speed;
        if (p.y > H + 30) {
          Object.assign(p, createParticle(false));
          p.x = Math.random() * W;
        }
        ctx.font = `${p.size}px "Courier New", monospace`;
        ctx.fillStyle = `rgba(${p.r}, ${p.g}, ${p.b}, ${p.opacity})`;
        ctx.fillText(p.symbol, p.x, p.y);
      });
      raf = requestAnimationFrame(draw);
    }

    draw();

    window.addEventListener('resize', () => {
      resize();
      particles.forEach((p) => {
        p.x = Math.min(p.x, W - 20);
        p.y = Math.min(p.y, H + 10);
      });
    }, { passive: true });
  }

  // --- Smooth scroll fallback ---
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const target = document.querySelector(link.getAttribute('href'));
      if (target) {
        e.preventDefault();
        if (cartOpen) closeCart();
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

})();
