// Forma mini store: products are data-driven JavaScript objects.
const products = [
  { id: 1, name: "Studio ceramic mug", category: "Home", description: "Hand-finished stoneware · 320 ml", price: 649, tag: "BESTSELLER", art: "mug", tone: "home" },
  { id: 2, name: "Arc desk lamp", category: "Desk", description: "Warm ambient light · Matte finish", price: 1899, tag: "DESIGN PICK", art: "lamp", tone: "desk" },
  { id: 3, name: "Daily notes journal", category: "Desk", description: "Recycled paper · 160 pages", price: 399, tag: "EVERYDAY", art: "notebook", tone: "desk" },
  { id: 4, name: "Market canvas tote", category: "Accessories", description: "Heavy cotton · Everyday carry", price: 549, tag: "POPULAR", art: "tote", tone: "accessories" },
  { id: 5, name: "Olive ceramic planter", category: "Home", description: "Textured ceramic · Indoor planter", price: 799, tag: "NEW", art: "planter", tone: "home" },
  { id: 6, name: "Calm water bottle", category: "Accessories", description: "Reusable bottle · 600 ml", price: 899, tag: "ESSENTIAL", art: "bottle", tone: "accessories" }
];

let cart = [];
let toastTimer;

const productGrid = document.querySelector("#product-grid");
const cartDrawer = document.querySelector("#cart-drawer");
const drawerBackdrop = document.querySelector("#drawer-backdrop");
const checkoutModal = document.querySelector("#checkout-modal");
const checkoutBackdrop = document.querySelector("#checkout-backdrop");

const formatPrice = (amount) => new Intl.NumberFormat("en-IN", {
  style: "currency", currency: "INR", maximumFractionDigits: 0
}).format(amount);

function productArt(product, mini = false) {
  const wrapper = document.createElement("div");
  wrapper.className = mini ? `mini-art visual-${product.tone}` : `product-visual visual-${product.tone}`;
  if (!mini) {
    const tag = document.createElement("span");
    tag.className = "product-tag";
    tag.textContent = product.tag;
    wrapper.append(tag);
  }
  const shape = document.createElement("div");
  shape.className = `shape shape-${product.art}`;
  wrapper.append(shape);
  return wrapper;
}

function renderProducts() {
  const query = document.querySelector("#search-input").value.trim().toLowerCase();
  const category = document.querySelector("#category-filter").value;
  const filtered = products.filter((product) => {
    const matchesText = `${product.name} ${product.description} ${product.category}`.toLowerCase().includes(query);
    return matchesText && (category === "all" || product.category === category);
  });

  productGrid.replaceChildren();
  if (!filtered.length) {
    const empty = document.createElement("p");
    empty.className = "empty-results";
    empty.textContent = "No objects found. Try another search or category.";
    productGrid.append(empty);
    return;
  }

  filtered.forEach((product) => {
    const card = document.createElement("article");
    card.className = "product-card";
    card.append(productArt(product));

    const info = document.createElement("div");
    info.className = "product-info";
    const details = document.createElement("div");
    const name = document.createElement("h3");
    name.textContent = product.name;
    const description = document.createElement("p");
    description.textContent = product.description;
    details.append(name, description);
    const price = document.createElement("span");
    price.className = "price";
    price.textContent = formatPrice(product.price);
    info.append(details, price);

    const addButton = document.createElement("button");
    addButton.className = "add-button";
    addButton.type = "button";
    addButton.innerHTML = "<span>Add to bag</span><span aria-hidden=\"true\">＋</span>";
    addButton.addEventListener("click", () => addToCart(product.id));
    card.append(info, addButton);
    productGrid.append(card);
  });
}

function addToCart(productId) {
  const existing = cart.find((item) => item.id === productId);
  if (existing) existing.quantity += 1;
  else cart.push({ id: productId, quantity: 1 });
  renderCart();
  showToast("Added to your bag");
}

function changeQuantity(productId, delta) {
  const item = cart.find((entry) => entry.id === productId);
  if (!item) return;
  item.quantity += delta;
  if (item.quantity <= 0) cart = cart.filter((entry) => entry.id !== productId);
  renderCart();
}

function removeFromCart(productId) {
  cart = cart.filter((item) => item.id !== productId);
  renderCart();
}

function cartQuantity() {
  return cart.reduce((sum, item) => sum + item.quantity, 0);
}

function cartSubtotal() {
  return cart.reduce((sum, item) => {
    const product = products.find((entry) => entry.id === item.id);
    return sum + product.price * item.quantity;
  }, 0);
}

function renderCart() {
  const count = cartQuantity();
  document.querySelector("#cart-count").textContent = count;
  document.querySelector("#drawer-count").textContent = `(${count})`;
  document.querySelector("#cart-total").textContent = formatPrice(cartSubtotal());
  const cartItems = document.querySelector("#cart-items");
  cartItems.replaceChildren();

  if (!cart.length) {
    const empty = document.createElement("div");
    empty.className = "empty-cart";
    const title = document.createElement("strong");
    title.textContent = "Your bag is taking a break.";
    const text = document.createElement("span");
    text.textContent = "Add something lovely from the collection.";
    empty.append(title, text);
    cartItems.append(empty);
    document.querySelector("#checkout-button").disabled = true;
    document.querySelector("#checkout-button").style.opacity = ".45";
    return;
  }

  document.querySelector("#checkout-button").disabled = false;
  document.querySelector("#checkout-button").style.opacity = "1";

  cart.forEach((item) => {
    const product = products.find((entry) => entry.id === item.id);
    const row = document.createElement("div");
    row.className = "cart-row";
    row.append(productArt(product, true));

    const details = document.createElement("div");
    details.className = "cart-product";
    const name = document.createElement("h3");
    name.textContent = product.name;
    const price = document.createElement("p");
    price.textContent = formatPrice(product.price);
    const quantity = document.createElement("div");
    quantity.className = "quantity";

    const minus = document.createElement("button");
    minus.type = "button";
    minus.textContent = "−";
    minus.setAttribute("aria-label", `Decrease ${product.name} quantity`);
    minus.addEventListener("click", () => changeQuantity(product.id, -1));
    const amount = document.createElement("span");
    amount.textContent = item.quantity;
    const plus = document.createElement("button");
    plus.type = "button";
    plus.textContent = "+";
    plus.setAttribute("aria-label", `Increase ${product.name} quantity`);
    plus.addEventListener("click", () => changeQuantity(product.id, 1));
    quantity.append(minus, amount, plus);

    const remove = document.createElement("button");
    remove.className = "remove-item";
    remove.type = "button";
    remove.textContent = "Remove";
    remove.addEventListener("click", () => removeFromCart(product.id));
    details.append(name, price, quantity, remove);

    const linePrice = document.createElement("strong");
    linePrice.className = "line-price";
    linePrice.textContent = formatPrice(product.price * item.quantity);
    row.append(details, linePrice);
    cartItems.append(row);
  });
}

function openCart() {
  cartDrawer.classList.add("open");
  drawerBackdrop.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}
function closeCart() {
  cartDrawer.classList.remove("open");
  drawerBackdrop.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
  if (!checkoutModal.classList.contains("open")) document.body.style.overflow = "";
}
function openCheckout() {
  if (!cart.length) return;
  renderCheckoutPreview();
  checkoutModal.classList.add("open");
  checkoutBackdrop.classList.add("open");
  checkoutModal.setAttribute("aria-hidden", "false");
}
function closeCheckout() {
  checkoutModal.classList.remove("open");
  checkoutBackdrop.classList.remove("open");
  checkoutModal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}
function renderCheckoutPreview() {
  const lines = document.querySelector("#checkout-lines");
  lines.replaceChildren();
  cart.forEach((item) => {
    const product = products.find((entry) => entry.id === item.id);
    const line = document.createElement("div");
    line.className = "checkout-line";
    const label = document.createElement("span");
    label.textContent = `${product.name} × ${item.quantity}`;
    const price = document.createElement("strong");
    price.textContent = formatPrice(product.price * item.quantity);
    line.append(label, price);
    lines.append(line);
  });
  document.querySelector("#checkout-total").textContent = formatPrice(cartSubtotal());
}
function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2100);
}

document.querySelector("#search-input").addEventListener("input", renderProducts);
document.querySelector("#category-filter").addEventListener("change", renderProducts);
document.querySelector("#open-cart").addEventListener("click", openCart);
document.querySelector("#close-cart").addEventListener("click", closeCart);
document.querySelector("#continue-shopping").addEventListener("click", closeCart);
drawerBackdrop.addEventListener("click", closeCart);
document.querySelector("#checkout-button").addEventListener("click", openCheckout);
document.querySelector("#close-checkout").addEventListener("click", closeCheckout);
document.querySelector("#finish-checkout").addEventListener("click", () => {
  closeCheckout();
  closeCart();
  showToast("Checkout preview complete — thanks for exploring!");
});
checkoutBackdrop.addEventListener("click", closeCheckout);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeCheckout();
    closeCart();
  }
});

renderProducts();
renderCart();
