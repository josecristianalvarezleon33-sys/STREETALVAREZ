const categories = [
  { id: "car-audio", name: "CAR AUDIO", short: "CAR", icon: "◉", image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=700&q=80" },
  { id: "dj-musica", name: "DJ Y MÚSICA", short: "MUSIC", icon: "♫", image: "https://images.unsplash.com/photo-1571266028243-d220c9c3b9dd?auto=format&fit=crop&w=700&q=80" },
  { id: "tecnologia", name: "TECNOLOGÍA", short: "TECH", icon: "⌘", image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=700&q=80" },
  { id: "hogar", name: "HOGAR", short: "HOME", icon: "⌂", image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=700&q=80" },
  { id: "moda", name: "MODA", short: "STYLE", icon: "✳", image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=80" },
  { id: "ofertas", name: "OFERTAS", short: "DEALS", icon: "↗", image: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=700&q=80" }
];

const state = { products: [], category: "all", query: "" };
const elements = {
  categoryGrid: document.querySelector("#category-grid"),
  categoryFilters: document.querySelector("#category-filters"),
  productGrid: document.querySelector("#product-grid"),
  search: document.querySelector("#product-search"),
  results: document.querySelector("#results-count"),
  empty: document.querySelector("#empty-state"),
  dialog: document.querySelector("#product-dialog"),
  dialogContent: document.querySelector("#dialog-content"),
  toast: document.querySelector("#toast")
};

function categoryName(id) {
  return categories.find((category) => category.id === id)?.name ?? "SELECCIÓN";
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;"
  })[character]);
}

function isAmazonUrl(value, base) {
  try {
    const url = new URL(value, base);
    return url.protocol === "https:" && /(^|\.)amazon\.(es|com|co\.uk|de|fr|it|ca|co\.jp|com\.au|com\.mx)$/.test(url.hostname);
  } catch {
    return false;
  }
}

function validateProducts(products) {
  const ids = new Set();
  for (const product of products) {
    if (!product || typeof product !== "object"
      || typeof product.id !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(product.id)
      || ids.has(product.id)
      || typeof product.name !== "string" || !product.name.trim()
      || !categories.some((category) => category.id === product.category && category.id !== "ofertas")
      || typeof product.description !== "string"
      || typeof product.image !== "string" || !product.image.startsWith("https://")
      || (product.price !== null && (!Number.isFinite(product.price) || product.price < 0))
      || (!product.amazonUrl && typeof product.amazonSearch !== "string")
      || (product.amazonUrl && !isAmazonUrl(product.amazonUrl, "https://www.amazon.es"))) {
      throw new TypeError("Each product must have a unique ID, valid category, HTTPS image, valid price, and Amazon link or search.");
    }
    ids.add(product.id);
  }
}

function renderCategoryTiles() {
  elements.categoryGrid.innerHTML = categories.map((category, index) => `
    <button class="category-card category-card-${index + 1}" type="button" data-category="${category.id}" style="--category-image:url('${category.image}')">
      <span class="category-card-top"><span>${category.short}</span><span>${String(index + 1).padStart(2, "0")}</span></span>
      <span class="category-card-icon" aria-hidden="true">${category.icon}</span>
      <span class="category-card-bottom"><strong>${category.name}</strong><span class="category-arrow" aria-hidden="true">↗</span></span>
    </button>
  `).join("");
}

function renderFilters() {
  elements.categoryFilters.innerHTML = [
    { id: "all", name: "TODO" },
    ...categories
  ].map((category) => `
    <button type="button" class="filter-chip${state.category === category.id ? " is-active" : ""}" data-category="${category.id}" aria-pressed="${state.category === category.id}">
      ${category.name}
    </button>
  `).join("");
}

function amazonUrl(product) {
  const config = window.STREETALVAREZ_CONFIG ?? {};
  const base = config.amazonMarketplace || "https://www.amazon.es";
  if (!isAmazonUrl(base, base)) throw new TypeError("The configured Amazon marketplace must be a supported HTTPS Amazon URL.");
  const url = product.amazonUrl
    ? new URL(product.amazonUrl, base)
    : new URL(`/s?k=${encodeURIComponent(product.amazonSearch || product.name)}`, base);
  if (config.affiliateTag) url.searchParams.set("tag", config.affiliateTag);
  return url.toString();
}

function productCard(product, index) {
  const badge = product.isDeal ? "OPORTUNIDAD" : product.isNew ? "NOVEDAD" : "";
  const price = product.price == null
    ? "CONSULTA PRECIO"
    : new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" }).format(product.price);
  const image = escapeHtml(product.image);
  const imageAlt = escapeHtml(product.imageAlt || product.name);
  return `
    <article class="product-card" style="--card-index:${index}">
      <button class="product-image-button" type="button" data-product="${escapeHtml(product.id)}" aria-label="Ver detalles de ${escapeHtml(product.name)}">
        <img src="${image}" alt="${imageAlt}" loading="lazy">
        <span class="product-label">${badge || categoryName(product.category)}</span>
        <span class="quick-view" aria-hidden="true">VER DETALLE ↗</span>
      </button>
      <div class="product-meta"><span>${categoryName(product.category)}</span><span>SA / ${String(index + 1).padStart(2, "0")}</span></div>
      <button class="product-title" type="button" data-product="${escapeHtml(product.id)}">${escapeHtml(product.name)}</button>
      <div class="product-card-bottom">
        <span class="product-price">${price}</span>
        <a class="buy-link" href="${escapeHtml(amazonUrl(product))}" target="_blank" rel="sponsored nofollow noopener" aria-label="Ver ${escapeHtml(product.name)} en Amazon">VER EN AMAZON <span aria-hidden="true">↗</span></a>
      </div>
    </article>
  `;
}

function filteredProducts() {
  const query = state.query.trim().toLocaleLowerCase("es");
  return state.products.filter((product) => {
    const categoryMatches = state.category === "all"
      || (state.category === "ofertas" ? product.isDeal : product.category === state.category);
    const text = `${product.name} ${product.description} ${categoryName(product.category)}`.toLocaleLowerCase("es");
    return categoryMatches && (!query || text.includes(query));
  });
}

function renderProducts() {
  const products = filteredProducts();
  elements.productGrid.innerHTML = products.map(productCard).join("");
  elements.empty.hidden = products.length > 0;
  elements.results.textContent = `${String(products.length).padStart(2, "0")} ${products.length === 1 ? "PRODUCTO" : "PRODUCTOS"}`;
  renderFilters();
}

function openProduct(id) {
  const product = state.products.find((item) => item.id === id);
  if (!product) return;
  const price = product.price == null
    ? "Consulta el precio actual en Amazon"
    : new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" }).format(product.price);
  const image = escapeHtml(product.image);
  elements.dialogContent.innerHTML = `
    <div class="dialog-image"><img src="${image}" alt="${escapeHtml(product.imageAlt || product.name)}"></div>
    <div class="dialog-details">
      <p class="eyebrow">${categoryName(product.category)} / STREETALVAREZ SELECTS</p>
      <h2 id="dialog-title">${escapeHtml(product.name)}</h2>
      <p class="dialog-description">${escapeHtml(product.description)}</p>
      <p class="dialog-price">${price}</p>
      <p class="dialog-disclaimer">El precio y la disponibilidad pueden variar. Consulta los detalles actualizados en Amazon.</p>
      <a class="primary-button dialog-buy" href="${escapeHtml(amazonUrl(product))}" target="_blank" rel="sponsored nofollow noopener">COMPRAR EN AMAZON <span aria-hidden="true">↗</span></a>
    </div>
  `;
  elements.dialog.showModal();
  history.replaceState(null, "", `#producto-${product.id}`);
}

function closeProduct() {
  elements.dialog.close();
  if (location.hash.startsWith("#producto-")) history.replaceState(null, "", "#catalogo");
}

function showLoadError() {
  elements.productGrid.innerHTML = `<p class="load-error">No se pudo cargar el catálogo. Comprueba que <code>products.json</code> está disponible y vuelve a cargar la página.</p>`;
  elements.results.textContent = "CATÁLOGO NO DISPONIBLE";
}

function bindEvents() {
  document.addEventListener("click", (event) => {
    const categoryButton = event.target.closest("[data-category]");
    if (categoryButton) {
      state.category = categoryButton.dataset.category;
      renderProducts();
      document.querySelector("#catalogo").scrollIntoView({ behavior: "smooth" });
      return;
    }
    const productButton = event.target.closest("[data-product]");
    if (productButton) openProduct(productButton.dataset.product);
  });
  elements.search.addEventListener("input", () => {
    state.query = elements.search.value;
    renderProducts();
  });
  document.querySelector("#clear-search").addEventListener("click", () => {
    state.category = "all";
    state.query = "";
    elements.search.value = "";
    renderProducts();
  });
  document.querySelector("#dialog-close").addEventListener("click", closeProduct);
  elements.dialog.addEventListener("click", (event) => {
    if (event.target === elements.dialog) closeProduct();
  });
  elements.dialog.addEventListener("close", () => {
    if (location.hash.startsWith("#producto-")) history.replaceState(null, "", "#catalogo");
  });
  document.querySelectorAll("[data-filter-link]").forEach((link) => {
    link.addEventListener("click", () => {
      state.category = link.dataset.filterLink;
      renderProducts();
    });
  });
  document.addEventListener("keydown", (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      elements.search.focus();
    }
    if (event.key === "Escape" && elements.dialog.open) closeProduct();
  });
}

async function init() {
  document.querySelector("#current-year").textContent = new Date().getFullYear();
  renderCategoryTiles();
  bindEvents();
  try {
    const response = await fetch("products.json");
    if (!response.ok) throw new Error(`Catalog request failed: ${response.status}`);
    const products = await response.json();
    if (!Array.isArray(products)) throw new TypeError("The product catalog must be an array.");
    validateProducts(products);
    state.products = products;
    renderProducts();
    const productId = location.hash.startsWith("#producto-") ? location.hash.slice("#producto-".length) : "";
    if (productId) openProduct(productId);
  } catch (error) {
    console.error("Could not load the STREETALVAREZ product catalog.", error);
    showLoadError();
  }
}

init();
