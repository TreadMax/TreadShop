const cart = [];
let products = [];

const productGrid = document.querySelector("#product-grid");
const cartCountElement = document.querySelector("#cart-count");

function updateCartCount() {
  cartCountElement.textContent = cart.length;
}

function renderProducts() {
  productGrid.innerHTML = products
    .map(function (product) {
      const hasDiscount = product.discount_percent > 0;
      return `
        <article class="product-card">
          ${hasDiscount ? `<span class="badge">-${product.discount_percent}%</span>` : ""}
          <img src="${product.image}" alt="${product.name}">
          <h3>${product.name}</h3>
          <p class="price">
            $${product.final_price.toFixed(2)}
            ${hasDiscount ? `<span class="old-price">$${product.price.toFixed(2)}</span>` : ""}
          </p>
          <button data-id="${product.id}">Add to Cart</button>
        </article>
      `;
    })
    .join("");
}

function addToCart(productId) {
  const product = products.find(function (p) {
    return p.id === productId;
  });
  if (!product) return;

  cart.push({ id: product.id, name: product.name, price: product.final_price });
  updateCartCount();
  console.log("Cart:", cart);
}

productGrid.addEventListener("click", function (event) {
  const button = event.target.closest("button[data-id]");
  if (!button) return;

  addToCart(Number(button.dataset.id));
});

async function loadProducts() {
  try {
    const response = await fetch("/api/products");
    if (!response.ok) {
      throw new Error(`Server responded with status ${response.status}`);
    }
    products = await response.json();
  } catch (error) {
    console.error("Could not reach the products API:", error);
    productGrid.innerHTML = "<p>Sorry, we could not load the products.</p>";
    return;
  }

  renderProducts();
}

loadProducts();