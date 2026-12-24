const state = {
  products: [],
  cart: JSON.parse(sessionStorage.getItem("cart") || "[]"),
};

function saveCart() {
  sessionStorage.setItem("cart", JSON.stringify(state.cart));
  const count = document.querySelector("[data-testid=cart-count]");
  if (count) count.textContent = String(state.cart.reduce((n, item) => n + item.qty, 0));
}

function addToCart(id) {
  const existing = state.cart.find((item) => item.id === id);
  if (existing) existing.qty += 1;
  else state.cart.push({ id, qty: 1 });
  saveCart();
}

async function loadProducts() {
  const res = await fetch("/api/products");
  const data = await res.json();
  state.products = data.products;
}

function renderShop() {
  const app = document.getElementById("app");
  app.innerHTML = `
    <h1>Catalog</h1>
    <p class="muted">Local demo store used by Reprism. Checkout is intentionally broken.</p>
    <div class="grid" data-testid="product-list">
      ${state.products
        .map(
          (p) => `
        <article class="card" data-testid="product-${p.id}">
          <h2>${p.name}</h2>
          <p class="muted">$${p.price}</p>
          <button data-testid="add-${p.id}" data-id="${p.id}">Add to cart</button>
        </article>`,
        )
        .join("")}
    </div>
  `;
  app.querySelectorAll("button[data-id]").forEach((btn) => {
    btn.addEventListener("click", () => addToCart(btn.getAttribute("data-id")));
  });
}

function renderCart() {
  const app = document.getElementById("app");
  const rows = state.cart
    .map((item) => {
      const product = state.products.find((p) => p.id === item.id);
      return `<li data-testid="cart-item-${item.id}">${product?.name || item.id} × ${item.qty}</li>`;
    })
    .join("");
  app.innerHTML = `
    <h1>Cart</h1>
    <ul data-testid="cart-list">${rows || "<li class='muted'>Cart is empty</li>"}</ul>
    <p><a href="/checkout" data-testid="go-checkout">Checkout</a></p>
  `;
}

function renderCheckout() {
  const app = document.getElementById("app");
  app.innerHTML = `
    <h1>Checkout</h1>
    <form data-testid="checkout-form">
      <label>Name <input data-testid="checkout-name" name="name" autocomplete="name" /></label>
      <label>Card <input data-testid="checkout-card" name="card" autocomplete="off" /></label>
      <button type="submit" data-testid="pay-now">Pay now</button>
    </form>
    <p data-testid="checkout-status" class="muted">Awaiting payment.</p>
  `;
  app.querySelector("form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const status = document.querySelector("[data-testid=checkout-status]");
    status.textContent = "Submitting…";
    const res = await fetch("/api/checkout", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ items: state.cart }),
    });
    if (!res.ok) {
      console.error("Checkout failed", res.status);
      status.className = "error";
      status.setAttribute("data-testid", "checkout-status");
      status.textContent = `Checkout failed (${res.status})`;
      return;
    }
    status.className = "muted";
    status.textContent = "Order placed";
    status.setAttribute("data-checkout-result", "success");
  });
}

async function route() {
  await loadProducts();
  saveCart();
  const path = location.pathname;
  if (path === "/cart") renderCart();
  else if (path === "/checkout") renderCheckout();
  else renderShop();
}

route();
