const products = [
  { id: 1, name: "Sunday Ceramic Vase", category: "Home", price: 42, badge: "Bestseller", image: "https://images.unsplash.com/photo-1578500494198-246f612d3b3d?auto=format&fit=crop&w=700&q=80" },
  { id: 2, name: "The Slow Morning Mug", category: "Home", price: 28, badge: "Handmade", image: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=700&q=80" },
  { id: 3, name: "Everywhere Canvas Tote", category: "Accessories", price: 36, badge: "Everyday fave", image: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=700&q=80" },
  { id: 4, name: "Cloud Nine Throw", category: "Home", price: 88, badge: "Small batch", image: "https://images.unsplash.com/photo-1600369671236-e74521d4b6ad?auto=format&fit=crop&w=700&q=80" },
  { id: 5, name: "Sunday Market Bowl", category: "Home", price: 34, badge: "", image: "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=700&q=80" },
  { id: 6, name: "Soft Landing Candle", category: "Wellness", price: 24, badge: "A little ritual", image: "https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=700&q=80" },
  { id: 7, name: "The Daily Carry Pouch", category: "Accessories", price: 32, badge: "", image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=700&q=80" },
  { id: 8, name: "Grounded Incense Set", category: "Wellness", price: 26, badge: "", image: "https://images.unsplash.com/photo-1602874801007-bd458bb1b8b6?auto=format&fit=crop&w=700&q=80" }
];

const productGrid = document.querySelector("#product-grid");
const emptyState = document.querySelector("#empty-state");
const searchInput = document.querySelector("#search-input");
const sortSelect = document.querySelector("#sort-select");
const cart = new Map();
const favorites = new Set();
let activeCategory = "All";
let toastTimer;

const formatPrice = (price) => `$${price.toFixed(2)}`;

function getVisibleProducts() {
  const search = searchInput.value.trim().toLowerCase();
  const visible = products.filter((product) => {
    const matchesCategory = activeCategory === "All" || product.category === activeCategory;
    const matchesSearch = `${product.name} ${product.category}`.toLowerCase().includes(search);
    return matchesCategory && matchesSearch;
  });

  if (sortSelect.value === "low") visible.sort((a, b) => a.price - b.price);
  if (sortSelect.value === "high") visible.sort((a, b) => b.price - a.price);
  return visible;
}

function renderProducts() {
  const visible = getVisibleProducts();
  productGrid.innerHTML = visible.map((product) => `
    <article class="product-card">
      <div class="product-image-wrap">
        <img class="product-image" src="${product.image}" alt="${product.name}" loading="lazy" />
        ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ""}
        <button class="favorite-button${favorites.has(product.id) ? " is-favorite" : ""}" data-favorite="${product.id}" aria-label="${favorites.has(product.id) ? "Remove" : "Add"} ${product.name} ${favorites.has(product.id) ? "from" : "to"} favorites" aria-pressed="${favorites.has(product.id)}">♡</button>
        <button class="add-button" data-add="${product.id}">Add to bag — ${formatPrice(product.price)}</button>
      </div>
      <div class="product-info">
        <div><p class="product-name">${product.name}</p><p class="product-category">${product.category}</p></div>
        <p class="product-price">${formatPrice(product.price)}</p>
      </div>
    </article>
  `).join("");
  emptyState.hidden = visible.length > 0;
  productGrid.hidden = visible.length === 0;
}

function renderCart() {
  const entries = Array.from(cart.entries());
  const itemCount = entries.reduce((sum, [, quantity]) => sum + quantity, 0);
  const subtotal = entries.reduce((sum, [id, quantity]) => {
    const product = products.find((item) => item.id === id);
    return sum + product.price * quantity;
  }, 0);

  document.querySelector("#cart-count").textContent = itemCount;
  document.querySelector("#drawer-item-count").textContent = `(${itemCount})`;
  document.querySelector("#cart-items").innerHTML = entries.map(([id, quantity]) => {
    const product = products.find((item) => item.id === id);
    return `
      <article class="cart-row">
        <img src="${product.image}" alt="" />
        <div>
          <p class="cart-item-title">${product.name}</p>
          <span class="cart-item-price">${formatPrice(product.price)}</span>
          <div class="quantity-control" aria-label="Quantity for ${product.name}">
            <button data-quantity="${id}" data-change="-1" aria-label="Decrease quantity">−</button>
            <span>${quantity}</span>
            <button data-quantity="${id}" data-change="1" aria-label="Increase quantity">+</button>
          </div>
        </div>
        <button class="remove-item" data-remove="${id}" aria-label="Remove ${product.name}">×</button>
      </article>
    `;
  }).join("");
  document.querySelector("#cart-subtotal").textContent = formatPrice(subtotal);
  document.querySelector("#cart-empty").hidden = itemCount > 0;
  document.querySelector("#drawer-footer").hidden = itemCount === 0;
}

function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2200);
}

function setCartOpen(isOpen) {
  const drawer = document.querySelector("#cart-drawer");
  const backdrop = document.querySelector("#drawer-backdrop");
  drawer.classList.toggle("is-open", isOpen);
  drawer.setAttribute("aria-hidden", String(!isOpen));
  backdrop.hidden = !isOpen;
  document.body.classList.toggle("drawer-open", isOpen);
  if (isOpen) document.querySelector("#cart-close").focus();
}

document.querySelector("#product-grid").addEventListener("click", (event) => {
  const addButton = event.target.closest("[data-add]");
  const favoriteButton = event.target.closest("[data-favorite]");
  if (addButton) {
    const id = Number(addButton.dataset.add);
    cart.set(id, (cart.get(id) || 0) + 1);
    renderCart();
    showToast(`${products.find((item) => item.id === id).name} added to your bag`);
  }
  if (favoriteButton) {
    const id = Number(favoriteButton.dataset.favorite);
    favorites.has(id) ? favorites.delete(id) : favorites.add(id);
    renderProducts();
  }
});

document.querySelector("#cart-items").addEventListener("click", (event) => {
  const quantityButton = event.target.closest("[data-quantity]");
  const removeButton = event.target.closest("[data-remove]");
  if (quantityButton) {
    const id = Number(quantityButton.dataset.quantity);
    const nextQuantity = (cart.get(id) || 0) + Number(quantityButton.dataset.change);
    if (nextQuantity > 0) cart.set(id, nextQuantity);
    else cart.delete(id);
    renderCart();
  }
  if (removeButton) {
    cart.delete(Number(removeButton.dataset.remove));
    renderCart();
  }
});

document.querySelectorAll(".filter-button").forEach((button) => {
  button.addEventListener("click", () => {
    activeCategory = button.dataset.category;
    document.querySelectorAll(".filter-button").forEach((filter) => {
      const isActive = filter === button;
      filter.classList.toggle("active", isActive);
      filter.setAttribute("aria-pressed", String(isActive));
    });
    renderProducts();
  });
});

document.querySelectorAll("[data-nav-category]").forEach((link) => {
  link.addEventListener("click", () => {
    activeCategory = link.dataset.navCategory;
    document.querySelectorAll(".filter-button").forEach((filter) => {
      const isActive = filter.dataset.category === activeCategory;
      filter.classList.toggle("active", isActive);
      filter.setAttribute("aria-pressed", String(isActive));
    });
    renderProducts();
  });
});

searchInput.addEventListener("input", renderProducts);
sortSelect.addEventListener("change", renderProducts);
document.querySelector("#cart-open").addEventListener("click", () => setCartOpen(true));
document.querySelector("#cart-close").addEventListener("click", () => setCartOpen(false));
document.querySelector("#drawer-backdrop").addEventListener("click", () => setCartOpen(false));
document.querySelector("#keep-browsing").addEventListener("click", () => setCartOpen(false));
document.querySelector("#checkout-button").addEventListener("click", () => showToast("Checkout is a demo — thanks for stopping by!"));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setCartOpen(false);
});

renderProducts();
renderCart();
