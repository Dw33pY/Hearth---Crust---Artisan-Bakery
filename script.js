// script.js — enhanced interactions, cart, animations

(function() {
  "use strict";

  // ---------- PRELOADER (LONGER, MORE ELEGANT) ----------
  const preloader = document.getElementById('preloader');
  const body = document.body;
  
  window.addEventListener('load', () => {
    // Minimum display time of 2.5 seconds for elegance
    setTimeout(() => {
      gsap.to(preloader, { 
        opacity: 0, 
        duration: 0.8, 
        ease: "power2.inOut",
        onComplete: () => {
          preloader.style.display = 'none';
          body.classList.remove('preload');
        }
      });
    }, 2500);
    
    initScrollTriggers();
  });

  // ---------- MENU DATA (with reliable image fallbacks) ----------
  const menuItems = [
    { id: 1, name: 'Country Sourdough', price: 8.5, category: 'bread', desc: 'Classic levain, 24h ferment', img: 'https://images.pexels.com/photos/209206/pexels-photo-209206.jpeg?auto=compress&cs=tinysrgb&w=400' },
    { id: 2, name: 'Butter Croissant', price: 4.2, category: 'pastry', desc: 'French butter, 3-day lamination', img: 'https://images.pexels.com/photos/461198/pexels-photo-461198.jpeg?auto=compress&cs=tinysrgb&w=400' },
    { id: 3, name: 'Pain au Chocolat', price: 4.8, category: 'pastry', desc: 'Valrhona batons', img: 'https://images.pexels.com/photos/209196/pexels-photo-209196.jpeg?auto=compress&cs=tinysrgb&w=400' },
    { id: 4, name: 'Kouign-Amann', price: 5.5, category: 'pastry', desc: 'Caramelized Breton pastry', img: 'https://images.pexels.com/photos/205961/pexels-photo-205961.jpeg?auto=compress&cs=tinysrgb&w=400' },
    { id: 5, name: 'Sesame Sourdough', price: 9.0, category: 'bread', desc: 'Toasted sesame, nutty crumb', img: 'https://images.pexels.com/photos/1775043/pexels-photo-1775043.jpeg?auto=compress&cs=tinysrgb&w=400' },
    { id: 6, name: 'Cinnamon Bun', price: 5.0, category: 'sweet', desc: 'Cardamom & brown butter', img: 'https://images.pexels.com/photos/3850984/pexels-photo-3850984.jpeg?auto=compress&cs=tinysrgb&w=400' },
    { id: 7, name: 'Olive Focaccia', price: 7.5, category: 'bread', desc: 'Rosemary, sea salt', img: 'https://images.pexels.com/photos/209206/pexels-photo-209206.jpeg?auto=compress&cs=tinysrgb&w=400' },
    { id: 8, name: 'Almond Croissant', price: 5.8, category: 'pastry', desc: 'Twice-baked, frangipane', img: 'https://images.pexels.com/photos/461198/pexels-photo-461198.jpeg?auto=compress&cs=tinysrgb&w=400' }
  ];

  // ---------- CART STATE ----------
  let cart = [];
  let currentCategory = 'all';
  
  // DOM elements
  const menuGrid = document.getElementById('menuGrid');
  const cartCountSpan = document.getElementById('cartCount');
  const cartItemsDiv = document.getElementById('cartItems');
  const cartTotalSpan = document.getElementById('cartTotal');
  const cartSidebar = document.getElementById('cartSidebar');
  const cartToggle = document.getElementById('cartToggle');
  const cartClose = document.getElementById('cartClose');
  const whatsappOrderBtn = document.getElementById('whatsappOrderBtn');
  const floatWa = document.getElementById('floatWa');
  const heroWaBtn = document.getElementById('heroWaBtn');
  const visitWaBtn = document.getElementById('visitWaBtn');
  const footerWaLink = document.getElementById('footerWaLink');

  // Image error handler
  function handleImageError(img) {
    img.src = 'https://images.pexels.com/photos/209206/pexels-photo-209206.jpeg?auto=compress&cs=tinysrgb&w=400';
  }

  // render menu with category filter
  function renderMenu(category = 'all') {
    if (!menuGrid) return;
    const filtered = category === 'all' ? menuItems : menuItems.filter(item => item.category === category);
    menuGrid.innerHTML = filtered.map(item => `
      <div class="menu-card" data-category="${item.category}">
        <img src="${item.img}" alt="${item.name}" loading="lazy" onerror="this.src='https://images.pexels.com/photos/209206/pexels-photo-209206.jpeg?auto=compress&cs=tinysrgb&w=400'">
        <h4>${item.name}</h4>
        <p class="menu-desc">${item.desc}</p>
        <p>$${item.price.toFixed(2)}</p>
        <button class="add-cart-btn" data-id="${item.id}" data-name="${item.name}" data-price="${item.price}">add to cart +</button>
      </div>
    `).join('');
    
    document.querySelectorAll('.add-cart-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = parseInt(btn.dataset.id);
        const name = btn.dataset.name;
        const price = parseFloat(btn.dataset.price);
        addToCart({ id, name, price });
      });
    });
  }

  // Add error handlers to all images
  document.querySelectorAll('img').forEach(img => {
    img.addEventListener('error', () => handleImageError(img));
  });

  // category buttons
  document.querySelectorAll('.category-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentCategory = btn.dataset.category;
      renderMenu(currentCategory);
    });
  });

  function addToCart(product) {
    const existing = cart.find(p => p.id === product.id);
    if (existing) { existing.quantity += 1; }
    else { cart.push({ ...product, quantity: 1 }); }
    updateCartUI();
    gsap.to('.cart-btn i', { scale: 1.2, duration: 0.15, yoyo: true, repeat: 1 });
  }

  function removeFromCart(id) {
    cart = cart.filter(p => p.id !== id);
    updateCartUI();
  }

  function updateCartUI() {
    const totalItems = cart.reduce((acc, p) => acc + p.quantity, 0);
    cartCountSpan.textContent = totalItems;
    
    if (cart.length === 0) {
      cartItemsDiv.innerHTML = '<p class="cart-empty">your basket is empty · add some warmth</p>';
      cartTotalSpan.textContent = '$0.00';
    } else {
      let html = '';
      let total = 0;
      cart.forEach(p => {
        total += p.price * p.quantity;
        html += `<div class="cart-item"><span>${p.name} (${p.quantity})</span><span>$${(p.price*p.quantity).toFixed(2)}</span><button class="remove-item" data-id="${p.id}">✕</button></div>`;
      });
      cartItemsDiv.innerHTML = html;
      cartTotalSpan.textContent = `$${total.toFixed(2)}`;
      document.querySelectorAll('.remove-item').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          removeFromCart(parseInt(btn.dataset.id));
        });
      });
    }
  }

  function generateWhatsAppMessage() {
    if (cart.length === 0) return "Hello! I'm interested in your bakery items. Could you share today's specials?";
    let msg = "🛒 *Order from Hearth & Crust* %0A";
    cart.forEach(p => { msg += `• ${p.name} x${p.quantity} — $${(p.price*p.quantity).toFixed(2)}%0A`; });
    const total = cart.reduce((s, p) => s + p.price * p.quantity, 0);
    msg += `%0A*Total: $${total.toFixed(2)}* %0A%0A(Please confirm availability)`;
    return msg;
  }

  function openWhatsApp() {
    const phone = '1555274878';
    const message = generateWhatsAppMessage();
    window.open(`https://wa.me/${phone}?text=${message}`, '_blank');
  }

  // cart toggle
  cartToggle.addEventListener('click', () => cartSidebar.classList.add('active'));
  cartClose.addEventListener('click', () => cartSidebar.classList.remove('active'));
  cartSidebar.addEventListener('click', (e) => { if (e.target === cartSidebar) cartSidebar.classList.remove('active'); });
  
  whatsappOrderBtn.addEventListener('click', openWhatsApp);
  floatWa.addEventListener('click', (e) => { e.preventDefault(); openWhatsApp(); });
  if (heroWaBtn) heroWaBtn.addEventListener('click', openWhatsApp);
  if (visitWaBtn) visitWaBtn.addEventListener('click', openWhatsApp);
  if (footerWaLink) footerWaLink.addEventListener('click', (e) => { e.preventDefault(); openWhatsApp(); });

  // ---------- BURGER MENU ----------
  const burger = document.getElementById('burger');
  const overlay = document.getElementById('menuOverlay');
  burger.addEventListener('click', () => {
    burger.classList.toggle('active');
    overlay.classList.toggle('active');
    body.style.overflow = overlay.classList.contains('active') ? 'hidden' : '';
  });
  document.querySelectorAll('.overlay-link').forEach(link => {
    link.addEventListener('click', () => {
      burger.classList.remove('active');
      overlay.classList.remove('active');
      body.style.overflow = '';
    });
  });

  // ---------- STICKY HEADER & BACK TO TOP ----------
  const header = document.getElementById('header');
  const backToTop = document.getElementById('backToTop');
  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 20);
    backToTop.classList.toggle('visible', window.scrollY > 400);
  });
  backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  // ---------- GSAP PARALLAX & SCROLLTRIGGER ----------
  function initScrollTriggers() {
    gsap.registerPlugin(ScrollTrigger);
    
    gsap.to('#heroParallax', {
      y: '15%',
      ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1.2 }
    });
    
    gsap.to('.story__img-wrapper--main', {
      y: -50,
      scrollTrigger: { trigger: '.story', start: 'top bottom', end: 'bottom top', scrub: 0.8 }
    });
    
    gsap.utils.toArray('.menu-card, .testimonial-card, .gallery__item').forEach(el => {
      gsap.from(el, {
        opacity: 0, y: 30,
        scrollTrigger: { trigger: el, start: 'top 85%', once: true }
      });
    });
    
    // floating bread parallax
    gsap.to('.floating-bread--1', {
      y: -60, x: 20,
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 }
    });
  }

  // smooth scroll
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const href = this.getAttribute('href');
      if (href === "#" || href === "") return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  // initialize
  renderMenu();
  updateCartUI();

  // preloader letter delays
  document.querySelectorAll('.preloader__text span').forEach((span, i) => {
    span.style.setProperty('--i', i);
  });

  gsap.to('.scroll-line', { height: 50, repeat: -1, yoyo: true, duration: 1.2, ease: "power1.inOut" });
  
  // Add error handlers to all existing and future images
  const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      mutation.addedNodes.forEach((node) => {
        if (node.nodeName === 'IMG') {
          node.addEventListener('error', () => handleImageError(node));
        } else if (node.querySelectorAll) {
          node.querySelectorAll('img').forEach(img => {
            img.addEventListener('error', () => handleImageError(img));
          });
        }
      });
    });
  });
  observer.observe(document.body, { childList: true, subtree: true });
})();