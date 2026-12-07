
    /* ============================================================
       LA GRANJA — Front-end demo interactions
       All cart and consent data stays in this browser (localStorage).
       Replace the WhatsApp placeholder URL before publishing.
       ============================================================ */
    const PRODUCTS = {
      classic: {
        id: 'classic', name: 'Pollo asado clásico — 8 piezas', price: 280,
        image: '../img/pollosx.avif'
      },
      family: {
        id: 'family', name: '1 kg de pierna', price: 280,
        image: '../img/pork1.webp'
      },
      crispy: {
        id: 'crispy', name: 'pierna o pollo', price: 280,
        image: '../img/full.webp'
      }
    };
    const CART_STORAGE_KEY = 'la-granja-cart-v1';
    const WHATSAPP_BUSINESS_LINK = 'https://wa.me/message/XXXXXXXXXXXX';
    const money = amount => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(amount);
    let cart = loadCart();
    let toastTimer;

    function loadCart() {
      try {
        const saved = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || '{}');
        const clean = {};
        Object.entries(saved).forEach(([id, qty]) => {
          if (PRODUCTS[id] && Number.isInteger(Number(qty)) && Number(qty) > 0) clean[id] = Math.min(99, Number(qty));
        });
        return clean;
      } catch (error) {
        console.warn('Could not read saved cart:', error);
        return {};
      }
    }

    function saveCart() {
      try { localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart)); }
      catch (error) { console.warn('Could not save cart:', error); }
    }

    function cartQuantity() {
      return Object.values(cart).reduce((sum, qty) => sum + qty, 0);
    }

    function cartTotal() {
      return Object.entries(cart).reduce((sum, [id, qty]) => sum + PRODUCTS[id].price * qty, 0);
    }

    function showToast(message) {
      const toast = document.getElementById('toast');
      toast.textContent = message;
      toast.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
    }

    function updateCartUI() {
      const count = cartQuantity();
      document.getElementById('cartCount').textContent = count;
      document.getElementById('summaryItems').textContent = count;
      document.getElementById('summaryTotal').textContent = money(cartTotal());
      const cartItems = document.getElementById('cartItems');
      if (!count) {
        cartItems.innerHTML = '<div class="empty-cart"><div><div class="empty-icon">🛒</div><strong>Tu carrito está esperando</strong><p>Añade un combo delicioso y aparecerá aquí.</p></div></div>';
      } else {
        cartItems.innerHTML = Object.entries(cart).map(([id, qty]) => {
          const product = PRODUCTS[id];
          return `<article class="cart-line" data-cart-line="${id}">
            <img src="${product.image}" alt="" />
            <div>
              <h3>${product.name}</h3>
              <div class="line-price">${money(product.price)} c/u</div>
              <div class="line-controls">
                <div class="mini-qty" aria-label="Controles de cantidad para ${product.name}">
                  <button type="button" data-cart-action="decrease" data-id="${id}" aria-label="Reducir cantidad">−</button>
                  <span>${qty}</span>
                  <button type="button" data-cart-action="increase" data-id="${id}" aria-label="Aumentar cantidad">+</button>
                </div>
                <button class="remove-item" type="button" data-cart-action="remove" data-id="${id}">Quitar</button>
              </div>
            </div>
            <strong class="line-subtotal">${money(product.price * qty)}</strong>
          </article>`;
        }).join('');
      }
      document.getElementById('placeOrder').disabled = count === 0;
      document.getElementById('placeOrder').style.opacity = count === 0 ? '.55' : '1';
      document.getElementById('placeOrder').style.cursor = count === 0 ? 'not-allowed' : 'pointer';
      saveCart();
    }

    function addToCart(id, quantity) {
      if (!PRODUCTS[id]) return;
      const safeQty = Math.max(1, Math.min(99, Math.floor(Number(quantity) || 1)));
      cart[id] = Math.min(99, (cart[id] || 0) + safeQty);
      updateCartUI();
      showToast(`Se añadió al carrito: ${safeQty} × ${PRODUCTS[id].name}`);
    }

    // Add-to-cart buttons read the quantity selected on their own product card.
    document.querySelectorAll('[data-add]').forEach(button => {
      button.addEventListener('click', () => {
        const card = button.closest('[data-product-card]');
        const input = card.querySelector('.qty-input');
        let qty = Number.parseInt(input.value, 10);
        if (!Number.isFinite(qty) || qty < 1) qty = 1;
        if (qty > 99) qty = 99;
        input.value = qty;
        addToCart(button.dataset.add, qty);
        input.value = 1;
      });
    });

    // Keep quantity selectors within the permitted range.
    document.querySelectorAll('.qty-input').forEach(input => {
      input.addEventListener('change', () => {
        let value = Number.parseInt(input.value, 10);
        if (!Number.isFinite(value) || value < 1) value = 1;
        input.value = Math.min(99, value);
      });
    });

    // Cart drawer open/close.
const cartDrawer = document.getElementById('cartDrawer');
const cartOverlay = document.getElementById('cartOverlay');

const openCartButton = document.getElementById('openCart');
const closeCartButton = document.getElementById('closeCart');

function openCart() {
  cartDrawer.classList.add('open');
  cartOverlay.classList.add('open');

  cartDrawer.setAttribute('aria-hidden', 'false');
  document.body.classList.add('locked');

  closeCartButton.focus();
}

function closeCart() {
  if (!cartDrawer.classList.contains('open')) return;

  // Regresar el foco antes de ocultar el carrito.
  openCartButton.focus();

  cartDrawer.classList.remove('open');
  cartOverlay.classList.remove('open');

  cartDrawer.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('locked');
}

openCartButton.addEventListener('click', openCart);
closeCartButton.addEventListener('click', closeCart);
document.getElementById('continueShopping').addEventListener('click', closeCart);
cartOverlay.addEventListener('click', closeCart);


    // Quantity changes and removals inside the cart use event delegation.
    document.getElementById('cartItems').addEventListener('click', event => {
      const button = event.target.closest('[data-cart-action]');
      if (!button) return;
      const { cartAction, id } = button.dataset;
      if (!PRODUCTS[id] || !cart[id]) return;
      if (cartAction === 'increase') cart[id] = Math.min(99, cart[id] + 1);
      if (cartAction === 'decrease') cart[id] = Math.max(1, cart[id] - 1);
      if (cartAction === 'remove') delete cart[id];
      updateCartUI();
    });

    // Demo checkout: deliberately does not submit an order or process payment.
     
         // Realizar pedido: redirigir a WhatsApp Business.
         document.getElementById('placeOrder').addEventListener('click', () => {
           if (!cartQuantity()) return;

           window.open(WHATSAPP_BUSINESS_LINK, "_blank");
         });


    // Mobile navigation.
    const menuToggle = document.getElementById('menuToggle');
    const mainNav = document.getElementById('mainNav');
    menuToggle.addEventListener('click', () => {
      const isOpen = mainNav.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      menuToggle.setAttribute('aria-label', isOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación');
    });
    mainNav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
      mainNav.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Abrir menú de navegación');
    }));

    // Cookie preferences.
   
    // Editable placeholder content for the footer information links.
    const policyContent = {
      privacy: `<p><strong>Política de privacidad provisional</strong></p><p>Esta sección es una plantilla para el aviso de privacidad de La Granja. Sustitúyela por información revisada y aprobada por el negocio antes de publicar el sitio.</p><h3>Información que recopilamos</h3><p>[Describe los datos personales que, en su caso, se recopilan a través del sitio web y cómo se obtienen.]</p><h3>Cómo utilizamos la información</h3><p>[Explica para qué se utiliza la información, la base jurídica cuando corresponda y si se comparte con proveedores de servicios.]</p><h3>Contacto</h3><p>[Añade los datos de contacto del negocio para consultas y solicitudes relacionadas con la privacidad.]</p>`,
      faq: `<p><strong>Preguntas frecuentes</strong></p><h3>¿Cómo puedo realizar un pedido?</h3><p>Este sitio web es una demostración de la interfaz. Utiliza el carrito para ver un pedido; el proceso de compra no envía el pedido al restaurante.</p><h3>¿Los precios están expresados en pesos mexicanos?</h3><p>Sí. Los precios que aparecen en la demostración están expresados en pesos mexicanos (MXN).</p><h3>¿Cómo puedo contactar con La Granja?</h3><p>Utiliza el enlace de WhatsApp o sustituye los datos provisionales por el número de teléfono, la dirección y el horario reales del restaurante.</p><h3>¿Puedo modificar un pedido después de realizarlo?</h3><p>[Añade la información confirmada por el restaurante sobre cambios y cancelaciones de pedidos.]</p>`,
      cookies: `<p><strong>Política de cookies provisional</strong></p><p>Esta demostración incluye una interfaz para gestionar las preferencias de cookies. Este prototipo no tiene conectado ningún servicio de analítica ni de publicidad.</p><h3>Categorías de cookies</h3><p>Las cookies estrictamente necesarias permiten las funciones esenciales del sitio. Las categorías de analítica, marketing y funcionalidad son opcionales en esta demostración de preferencias.</p><h3>Cómo gestionar las preferencias</h3><p>Puedes volver a abrir las preferencias de cookies mediante el enlace Configuración de cookies que aparece en el pie de página. Sustituye esta plantilla por una descripción completa de las tecnologías que realmente se utilicen en el sitio web publicado.</p><h3>Revisión legal</h3><p>Este texto de ejemplo no constituye asesoramiento jurídico ni certifica el cumplimiento del RGPD, ePrivacy u otras leyes de privacidad.</p>`
    };
    const policyTitles = { privacy: 'Política de privacidad', faq: 'Preguntas frecuentes', cookies: 'Política de cookies' };
    document.querySelectorAll('[data-policy]').forEach(button => {
      button.addEventListener('click', () => {
        const type = button.dataset.policy;
        document.getElementById('policyTitle').textContent = policyTitles[type];
        document.getElementById('policyContent').innerHTML = policyContent[type];
        document.getElementById('policyModal').classList.add('show');
        document.body.classList.add('locked');
      });
    });

    // Close modal buttons and click-outside behavior.
    document.querySelectorAll('[data-close-modal]').forEach(button => {
      button.addEventListener('click', () => closeModal(document.getElementById(button.dataset.closeModal)));
    });
    document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
      backdrop.addEventListener('click', event => {
        if (event.target === backdrop) closeModal(backdrop);
      });
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        closeCart();
        document.querySelectorAll('.modal-backdrop.show').forEach(modal => closeModal(modal));
        mainNav.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
      }
    });

    // Initial render restores any cart items from the previous visit.
    updateCartUI();
  