const INITIAL_BATCH_SIZE = 12;
const SCROLL_BATCH_SIZE = 8;
const MAX_PRODUCTS = 40;
const SIMULATED_DELAY_MS = 1100;

const productsGrid = document.getElementById("products-grid");
const sentinel = document.getElementById("scroll-sentinel");
const cartCountEl = document.getElementById("cart-count");
const loginBtn = document.getElementById("login-btn");
const cartBtn = document.getElementById("cart-btn");

let loadedCount = 0;
let isLoading = false;
let cartCount = 0;

const SAMPLE_TITLES = [
  "P.E.K.K.A",
  "Montapuercos",
  "Mago Eléctrico",
  "Megacaballero",
  "Princesa",
  "Minero",
  "El Tronco",
  "Barril de Duendes",
  "Dragón Infernal",
  "Leñador",
  "Cementerio",
  "Cofre Legendario"
];

const SAMPLE_DESCRIPTIONS = [
  "Carta de alto impacto ideal para liderar ataques imparables en la Arena.",
  "Velocidad y daño explosivo para castigar torres descuidadas.",
  "Controla el ritmo de la partida con ataques de área y soporte táctico.",
  "Imprescindible en mazos competitivos de ligas altas y desafíos."
];

const CARD_IMAGES = [
  "https://royaleapi.github.io/cr-api-assets/cards/pekka.png",
  "https://royaleapi.github.io/cr-api-assets/cards/hog-rider.png",
  "https://royaleapi.github.io/cr-api-assets/cards/electro-wizard.png",
  "https://royaleapi.github.io/cr-api-assets/cards/mega-knight.png",
  "https://royaleapi.github.io/cr-api-assets/cards/princess.png",
  "https://royaleapi.github.io/cr-api-assets/cards/miner.png",
  "https://royaleapi.github.io/cr-api-assets/cards/the-log.png",
  "https://royaleapi.github.io/cr-api-assets/cards/goblin-barrel.png",
  "https://royaleapi.github.io/cr-api-assets/cards/inferno-dragon.png",
  "https://royaleapi.github.io/cr-api-assets/cards/lumberjack.png",
  "https://royaleapi.github.io/cr-api-assets/cards/graveyard.png",
  "https://royaleapi.github.io/cr-api-assets/chests/chest-legendary.png"
];

function createProductImageSvg(index, title) {
  const hue = (index * 37) % 360;
  const icon = PRODUCT_ICONS[(index - 1) % PRODUCT_ICONS.length];
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
      <defs>
        <linearGradient id="g${index}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="hsl(${hue}, 70%, 90%)" />
          <stop offset="100%" stop-color="hsl(${(hue + 40) % 360}, 75%, 76%)" />
        </linearGradient>
      </defs>
      <rect width="400" height="300" fill="url(#g${index})" />
      <circle cx="200" cy="150" r="84" fill="rgba(255,255,255,0.55)" />
      ${icon}
      <text x="200" y="268" text-anchor="middle" font-family="system-ui, sans-serif" font-size="16" font-weight="700" fill="rgba(17,24,39,0.8)">
        ${title}
      </text>
    </svg>
  `.trim();
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function fetchProducts(startIndex, count) {
  return new Promise((resolve) => {
    setTimeout(() => {
      const items = [];
      for (let i = 0; i < count; i++) {
        const id = startIndex + i + 1;
        if (id > MAX_PRODUCTS) break;
        const title = `${SAMPLE_TITLES[(id - 1) % SAMPLE_TITLES.length]} #${id}`;
        const description = SAMPLE_DESCRIPTIONS[(id - 1) % SAMPLE_DESCRIPTIONS.length];
        const price = (19.99 + ((id * 13) % 180)).toFixed(2);
        items.push({
          id,
          title,
          description,
          price,
          image: CARD_IMAGES[(id - 1) % CARD_IMAGES.length]
        });
      }
      resolve(items);
    }, SIMULATED_DELAY_MS);
  });
}

function createSkeletonCard() {
  const card = document.createElement("article");
  card.className = "skeleton-card";
  card.setAttribute("aria-hidden", "true");
  card.innerHTML = `
    <div class="skeleton-box skeleton-image"></div>
    <div class="skeleton-body">
      <div class="skeleton-box skeleton-title"></div>
      <div class="skeleton-box skeleton-text"></div>
      <div class="skeleton-box skeleton-text short"></div>
      <div class="skeleton-box skeleton-price"></div>
    </div>
  `;
  return card;
}

function createProductCard(product, animate = false) {
  const card = document.createElement("article");
  card.className = animate ? "product-card fade-in" : "product-card";
  card.innerHTML = `
    <img class="product-image" src="${product.image}" alt="${product.title}" loading="lazy" />
    <div class="product-body">
      <h2 class="product-title">${product.title}</h2>
      <p class="product-description">${product.description}</p>
      <div class="product-footer">
        <span class="product-price">$${product.price}</span>
        <button class="add-to-cart-btn" type="button">Agregar</button>
      </div>
    </div>
  `;

  card.querySelector(".add-to-cart-btn").addEventListener("click", () => {
    cartCount += 1;
    cartCountEl.textContent = String(cartCount);
  });

  return card;
}

async function loadNextBatch(batchSize, animateOnEnter) {
  if (isLoading || loadedCount >= MAX_PRODUCTS) return;
  isLoading = true;

  const remaining = MAX_PRODUCTS - loadedCount;
  const countToLoad = Math.min(batchSize, remaining);

  const skeletons = [];
  for (let i = 0; i < countToLoad; i++) {
    const skeleton = createSkeletonCard();
    skeletons.push(skeleton);
    productsGrid.appendChild(skeleton);
  }

  const products = await fetchProducts(loadedCount, countToLoad);

  products.forEach((product, idx) => {
    const card = createProductCard(product, animateOnEnter);
    productsGrid.replaceChild(card, skeletons[idx]);
  });

  loadedCount += products.length;
  isLoading = false;

  if (loadedCount >= MAX_PRODUCTS) {
    observer.disconnect();
  }
}

const observer = new IntersectionObserver(
  (entries) => {
    if (entries[0].isIntersecting) {
      loadNextBatch(SCROLL_BATCH_SIZE, true);
    }
  },
  { rootMargin: "150px" }
);

loginBtn.addEventListener("click", () => {
  alert("Inicio de sesión con Supercell ID: próximamente disponible.");
});

cartBtn.addEventListener("click", () => {
  alert(`Tienes ${cartCount} carta(s) en tu mazo.`);
});

// Carga inicial de al menos 10 productos con skeleton loaders
loadNextBatch(INITIAL_BATCH_SIZE, false).then(() => {
  observer.observe(sentinel);
});

const customCursor = document.getElementById("custom-cursor");
if (customCursor) {
  document.addEventListener("mousemove", (e) => {
    customCursor.style.left = `${e.clientX}px`;
    customCursor.style.top = `${e.clientY}px`;
    customCursor.style.opacity = "1";
  });

  document.addEventListener("mouseleave", () => {
    customCursor.style.opacity = "0";
  });

  document.addEventListener("pointerdown", (e) => {
    customCursor.classList.add("clicking");
    const ripple = document.createElement("div");
    ripple.className = "cursor-ripple";
    ripple.style.left = `${e.clientX}px`;
    ripple.style.top = `${e.clientY}px`;
    document.body.appendChild(ripple);
    ripple.addEventListener("animationend", () => ripple.remove());
  });

  document.addEventListener("pointerup", () => {
    customCursor.classList.remove("clicking");
  });
}

// Pestañas funcionales de la barra superior con recursos de RoyaleAPI
const CHEST_ITEMS = [
  { title: "Cofre Legendario", description: "Garantiza una carta Legendaria de cualquier arena.", price: "500 Gemas", image: "https://royaleapi.github.io/cr-api-assets/chests/chest-legendary.png" },
  { title: "Cofre Supermágico", description: "Gran cantidad de cartas épicas, especiales y oro.", price: "4900 Gemas", image: "https://royaleapi.github.io/cr-api-assets/chests/chest-supermagical.png" },
  { title: "Cofre Mágico", description: "Contiene cartas épicas y especiales garantizadas.", price: "800 Gemas", image: "https://royaleapi.github.io/cr-api-assets/chests/chest-magical.png" },
  { title: "Cofre Gigante", description: "Repleto de cartas comunes y especiales para subir de nivel.", price: "490 Gemas", image: "https://royaleapi.github.io/cr-api-assets/chests/chest-giant.png" },
  { title: "Cofre Épico", description: "Solo contiene cartas épicas de tu arena actual.", price: "10000 Oro", image: "https://royaleapi.github.io/cr-api-assets/chests/chest-epic.png" },
  { title: "Cofre de Coronas", description: "Recompensa diaria por conseguir 10 coronas en batalla.", price: "Gratis", image: "https://royaleapi.github.io/cr-api-assets/chests/chest-crown.png" }
];

const DECK_ITEMS = [
  { title: "Hog 2.6 Cycle", description: "Ciclo rápido de Montapuercos con defensa precisa.", elixir: "2.6 Elixir", cards: ["hog-rider", "musketeer", "ice-golem", "cannon", "fireball", "the-log", "skeletons", "ice-spirit"] },
  { title: "P.E.K.K.A Bridge Spam", description: "Presión constante en ambos carriles y contraataque letal.", elixir: "3.9 Elixir", cards: ["pekka", "battle-ram", "bandit", "electro-wizard", "royal-ghost", "magic-archer", "poison", "zap"] },
  { title: "Log Bait Clásico", description: "Fuerza el Tronco rival y castiga con Barril de Duendes.", elixir: "3.3 Elixir", cards: ["goblin-barrel", "princess", "knight", "goblin-gang", "inferno-tower", "rocket", "the-log", "ice-spirit"] },
  { title: "LavaLoon", description: "Combo aéreo imparable con Sabueso de Lava y Globo.", elixir: "4.1 Elixir", cards: ["lava-hound", "balloon", "mega-minion", "skeleton-dragons", "barbarians", "fireball", "zap", "tombstone"] }
];

const CLAN_ITEMS = [
  { title: "Arena Royale Elite", description: "Clan competitivo de Guerras de Clanes · 48/50 miembros", trophies: "72,400 Trofeos", image: "https://royaleapi.github.io/cr-api-assets/badges/A_Char_King_01.png" },
  { title: "Caballeros del P.E.K.K.A", description: "Donaciones activas las 24h · 45/50 miembros", trophies: "65,120 Trofeos", image: "https://royaleapi.github.io/cr-api-assets/badges/A_Char_Pekka_01.png" },
  { title: "Cohete Latino", description: "Torneos semanales y práctica de mazos · 42/50 miembros", trophies: "58,900 Trofeos", image: "https://royaleapi.github.io/cr-api-assets/badges/A_Char_Rocket_01.png" },
  { title: "Coronas Doradas", description: "Abierto a jugadores de Arena 15+ · 39/50 miembros", trophies: "51,300 Trofeos", image: "https://royaleapi.github.io/cr-api-assets/badges/A_Char_Crown_01.png" }
];

const heroTitle = document.querySelector(".hero h1");
const heroDesc = document.querySelector(".hero p");
const navLinks = document.querySelectorAll(".nav-list a[data-tab], .mobile-bottom-nav a[data-tab]");

function renderSimpleCards(items, priceKey, actionLabel) {
  productsGrid.innerHTML = "";
  items.forEach((item) => {
    const card = document.createElement("article");
    card.className = "product-card fade-in";
    card.innerHTML = `
      <img class="product-image" src="${item.image}" alt="${item.title}" loading="lazy" style="object-fit: contain; padding: 0.75rem; background: radial-gradient(circle, #1e3a6e 0%, #0f1d38 100%);" />
      <div class="product-body">
        <h2 class="product-title">${item.title}</h2>
        <p class="product-description">${item.description}</p>
        <div class="product-footer">
          <span class="product-price">${item[priceKey]}</span>
          <button class="add-to-cart-btn" type="button">${actionLabel}</button>
        </div>
      </div>
    `;
    card.querySelector(".add-to-cart-btn").addEventListener("click", () => {
      alert(`${item.title}: acción realizada.`);
    });
    productsGrid.appendChild(card);
  });
}

function renderDecks() {
  productsGrid.innerHTML = "";
  DECK_ITEMS.forEach((deck) => {
    const card = document.createElement("article");
    card.className = "product-card fade-in";
    const imgs = deck.cards
      .map((c) => `<img src="https://royaleapi.github.io/cr-api-assets/cards/${c}.png" alt="${c}" loading="lazy" />`)
      .join("");
    card.innerHTML = `
      <div class="deck-cards-row">${imgs}</div>
      <div class="product-body">
        <h2 class="product-title">${deck.title}</h2>
        <p class="product-description">${deck.description}</p>
        <div class="product-footer">
          <span class="product-price">${deck.elixir}</span>
          <button class="add-to-cart-btn" type="button">Copiar Mazo</button>
        </div>
      </div>
    `;
    card.querySelector(".add-to-cart-btn").addEventListener("click", () => {
      alert(`Mazo "${deck.title}" copiado.`);
    });
    productsGrid.appendChild(card);
  });
}

navLinks.forEach((link) => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    const tab = link.dataset.tab;
    navLinks.forEach((l) => l.classList.toggle("active", l.dataset.tab === tab));

    if (tab === "cartas") {
      heroTitle.textContent = "Arsenal de la Arena Real";
      heroDesc.textContent = "Cartas legendarias, cofres épicos y oro para dominar cada partida. Desplázate para descubrir más.";
      loadedCount = 0;
      productsGrid.innerHTML = "";
      loadNextBatch(INITIAL_BATCH_SIZE, false).then(() => observer.observe(sentinel));
    } else {
      observer.unobserve(sentinel);
      if (tab === "cofres") {
        heroTitle.textContent = "Cofres de la Tienda";
        heroDesc.textContent = "Abre cofres oficiales para desbloquear cartas y oro.";
        renderSimpleCards(CHEST_ITEMS, "price", "Abrir");
      } else if (tab === "mazos") {
        heroTitle.textContent = "Mazos Meta Competitivos";
        heroDesc.textContent = "Los mejores mazos de la temporada listos para copiar.";
        renderDecks();
      } else if (tab === "clanes") {
        heroTitle.textContent = "Clanes Destacados";
        heroDesc.textContent = "Únete a un clan activo para competir en Guerras de Clanes.";
        renderSimpleCards(CLAN_ITEMS, "trophies", "Unirse");
      }
    }
  });
});

// Mascota interactiva: caminar, agarrar y lanzar
const mascot = document.getElementById("page-mascot");
if (mascot) {
  const mamboAudio = new Audio("mambo.mp3");
  let lastMamboAt = 0;
  function playMambo() {
    const now = performance.now();
    if (now - lastMamboAt < 180) return;
    lastMamboAt = now;
    mamboAudio.currentTime = 0;
    mamboAudio.play().catch(() => {});
  }

  const SIZE = 96;
  const GRAVITY = 0.55;
  const BOUNCE = 0.65;
  const WALK_SPEED = 1.6;

  let x = Math.max(20, window.innerWidth * 0.2);
  let y = window.innerHeight - SIZE;
  let vx = WALK_SPEED;
  let vy = 0;
  let facing = 1;
  let isDragging = false;
  let dragOffsetX = 0;
  let dragOffsetY = 0;
  let lastPointerX = 0;
  let lastPointerY = 0;
  let walkTick = 0;

  mascot.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    playMambo();
    isDragging = true;
    mascot.setPointerCapture(e.pointerId);
    dragOffsetX = e.clientX - x;
    dragOffsetY = e.clientY - y;
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;
    vx = 0;
    vy = 0;
  });

  mascot.addEventListener("pointermove", (e) => {
    if (!isDragging) return;
    const dx = e.clientX - lastPointerX;
    const dy = e.clientY - lastPointerY;
    vx = Math.max(-28, Math.min(28, dx * 1.1));
    vy = Math.max(-28, Math.min(28, dy * 1.1));
    x = e.clientX - dragOffsetX;
    y = e.clientY - dragOffsetY;
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;
    if (Math.abs(dx) > 0.5) facing = dx > 0 ? 1 : -1;
  });

  const releaseMascot = (e) => {
    if (!isDragging) return;
    isDragging = false;
    if (Math.hypot(vx, vy) > 2) {
      playMambo();
    }
    if (mascot.hasPointerCapture(e.pointerId)) {
      mascot.releasePointerCapture(e.pointerId);
    }
  };

  mascot.addEventListener("pointerup", releaseMascot);
  mascot.addEventListener("pointercancel", releaseMascot);

  function updateMascot() {
    const maxX = window.innerWidth - SIZE;
    const groundY = window.innerHeight - SIZE;

    if (!isDragging) {
      if (y < groundY || Math.abs(vy) > 0.5) {
        vy += GRAVITY;
        x += vx;
        y += vy;

        if (x < 0) {
          x = 0;
          vx = Math.abs(vx) * BOUNCE;
          facing = 1;
          playMambo();
        } else if (x > maxX) {
          x = maxX;
          vx = -Math.abs(vx) * BOUNCE;
          facing = -1;
          playMambo();
        }

        if (y < 0) {
          y = 0;
          vy = Math.abs(vy) * BOUNCE;
          playMambo();
        } else if (y >= groundY) {
          y = groundY;
          if (Math.abs(vy) > 3.5) {
            vy = -vy * BOUNCE;
            vx *= 0.82;
            playMambo();
          } else {
            vy = 0;
            vx = facing * WALK_SPEED;
          }
        }
      } else {
        // Caminando por la parte inferior de la página
        y = groundY;
        x += vx;
        walkTick += 0.18;

        if (x <= 0) {
          x = 0;
          facing = 1;
          vx = WALK_SPEED;
        } else if (x >= maxX) {
          x = maxX;
          facing = -1;
          vx = -WALK_SPEED;
        } else if (Math.random() < 0.004) {
          facing *= -1;
          vx = facing * WALK_SPEED;
        }
      }
    }

    const bob = !isDragging && vy === 0 ? Math.abs(Math.sin(walkTick)) * -5 : 0;
    mascot.style.transform = `translate3d(${x}px, ${y + bob}px, 0) scaleX(${facing})`;
    requestAnimationFrame(updateMascot);
  }

  requestAnimationFrame(updateMascot);
}

// Jumpscare (4% de probabilidad por clic, una sola vez vía localStorage) + Código Konami
const jumpscareOverlay = document.getElementById("jumpscare-overlay");
const jumpscareVideo = document.getElementById("jumpscare-video");
const JUMPSCARE_KEY = "arenaagy_foxy_triggered";

function triggerJumpscare(markAsSeen = true) {
  if (!jumpscareOverlay || !jumpscareVideo) return;
  if (markAsSeen) {
    localStorage.setItem(JUMPSCARE_KEY, "1");
  }
  jumpscareOverlay.hidden = false;
  jumpscareVideo.currentTime = 0;
  jumpscareVideo.play().catch(() => {});
}

if (jumpscareOverlay && jumpscareVideo) {
  jumpscareVideo.addEventListener("ended", () => {
    jumpscareOverlay.hidden = true;
  });

  document.addEventListener("click", () => {
    if (localStorage.getItem(JUMPSCARE_KEY)) return;
    if (Math.random() < 0.04) {
      triggerJumpscare(true);
    }
  });

  const KONAMI = ["arrowup", "arrowup", "arrowdown", "arrowdown", "arrowleft", "arrowright", "arrowleft", "arrowright", "b", "a"];
  let konamiIndex = 0;

  document.addEventListener("keydown", (e) => {
    const key = e.key.toLowerCase();
    if (key === KONAMI[konamiIndex]) {
      konamiIndex++;
      if (konamiIndex === KONAMI.length) {
        konamiIndex = 0;
        triggerJumpscare(false);
      }
    } else {
      konamiIndex = key === KONAMI[0] ? 1 : 0;
    }
  });
}
