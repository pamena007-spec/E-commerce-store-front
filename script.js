const API = "https://fakestoreapi.com/products";

let products = [];
let cart = JSON.parse(localStorage.getItem("cart")) || [];

const productList = document.getElementById("product-list");
const message = document.getElementById("message");
const cartItems = document.getElementById("cart-items");

async function getProducts() {
    try {
        message.innerText = "Loading products...";

        const response = await fetch(API);

        if (!response.ok) {
            throw new Error("Failed to load products");
        }

        products = await response.json();

        message.innerText = "";
        showCategories();
        displayProducts(products);

    } catch (error) {
        message.innerText = "Error loading products. Please try again.";
    }
}

function showCategories() {
    const categorySelect = document.getElementById("category");

    const categories = [...new Set(
        products.map(product => product.category)
    )];

    categories.forEach(category => {
        const option = document.createElement("option");
        option.value = category;
        option.innerText = category;
        categorySelect.appendChild(option);
    });
}

function displayProducts(items) {
    productList.innerHTML = "";

    if (items.length === 0) {
        productList.innerHTML = "<p>No products found.</p>";
        return;
    }

    items.forEach(product => {
        const card = document.createElement("div");

        card.className = "product-card";

        card.innerHTML = `
            <img src="${product.image}" alt="Product">
            <h3>${product.title}</h3>
            <p>Price: $${product.price.toFixed(2)}</p>
            <p>Rating: ${product.rating.rate} ★</p>
            <button onclick="addToCart(${product.id})">
                Add to Cart
            </button>
            <button onclick="viewDetails(${product.id})">
                View Details
            </button>
        `;

        productList.appendChild(card);
    });
}

function addToCart(id) {
    const product = products.find(item => item.id === id);

    if (!product) return;

    const existing = cart.find(item => item.id === id);

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({...product, quantity: 1});
    }

    updateCart();
}

function updateCart() {
    localStorage.setItem("cart", JSON.stringify(cart));

    cartItems.innerHTML = "";

    let total = 0;
    let count = 0;

    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;

        total += itemTotal;
        count += item.quantity;

        const div = document.createElement("div");
        div.className = "cart-item";

        div.innerHTML = `
            <span>${item.title}</span>
            <span>$${itemTotal.toFixed(2)}</span>

            <button onclick="changeQuantity(${item.id}, -1)">-</button>
            ${item.quantity}
            <button onclick="changeQuantity(${item.id}, 1)">+</button>

            <button onclick="removeItem(${item.id})">Remove</button>
        `;

        cartItems.appendChild(div);
    });

    document.getElementById("total").innerText =
        "Total: $" + total.toFixed(2);

    document.getElementById("cart-count").innerText = count;
}

function changeQuantity(id, change) {
    const item = cart.find(item => item.id === id);

    if (!item) return;

    item.quantity += change;

    if (item.quantity <= 0) {
        removeItem(id);
    } else {
        updateCart();
    }
}

function removeItem(id) {
    cart = cart.filter(item => item.id !== id);
    updateCart();
}

function viewDetails(id) {
    const product = products.find(item => item.id === id);

    if (product) {
        alert(
            product.title + "\n\n" +
            product.description + "\n\n" +
            "Price: $" + product.price
        );
    }
}

function filterProducts() {
    const search = document.getElementById("search")
        .value.toLowerCase();

    const category = document.getElementById("category").value;
    const sort = document.getElementById("sort").value;

    let filtered = products.filter(product =>
        product.title.toLowerCase().includes(search)
    );

    if (category !== "all") {
        filtered = filtered.filter(product =>
            product.category === category
        );
    }

    if (sort === "low") {
        filtered.sort((a, b) => a.price - b.price);
    }

    if (sort === "high") {
        filtered.sort((a, b) => b.price - a.price);
    }

    displayProducts(filtered);
}

document.getElementById("search")
    .addEventListener("input", filterProducts);

document.getElementById("category")
    .addEventListener("change", filterProducts);

document.getElementById("sort")
    .addEventListener("change", filterProducts);

updateCart();
getProducts();