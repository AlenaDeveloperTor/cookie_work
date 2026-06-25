
//shop.js — витрина товаров
//Корзина хранится в localStorage


const CART_KEY = "shop_cart"

// ---------- РАБОТА С LOCALSTORAGE ----------

function getCart() {
  try {
    const raw = localStorage.getItem(CART_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart))
  updateCartCount()
}

function updateCartCount() {
  const el = document.getElementById("cart-count-header")
  if (el) el.textContent = getCart().length
}

// ---------- ФОРМАТИРОВАНИЕ ----------

function formatPrice(price) {
  return price.toLocaleString("ru-RU") + " ₽"
}

// ---------- ЗАГРУЗКА ТОВАРОВ ----------

let products = []

async function loadProducts() {
  try {
    const res = await fetch("http://127.0.0.1:8080/api/products")
    products = await res.json()
    renderProducts()
  } catch (err) {
    console.error("Ошибка загрузки товаров:", err)
  }
}

function renderProducts() {
  const container = document.getElementById("products-container")
  container.innerHTML = ""

  products.forEach((p) => {
    const card = document.createElement("div")
    card.className = "product-card"
    card.innerHTML = `
      <h3>${p.name}</h3>
      <div class="price">${formatPrice(p.price)}</div>
      <div class="desc">${p.description}</div>
      <button onclick="addToCart(${p.id})">В корзину</button>
    `
    container.appendChild(card)
  })
}

// ---------- ДОБАВЛЕНИЕ В КОРЗИНУ ----------

function addToCart(productId) {
  const cart = getCart()
  cart.push(productId)
  saveCart(cart)
  showNotification("Товар добавлен в корзину ✓")
}

// ---------- УВЕДОМЛЕНИЕ ----------

function showNotification(text, type = "success") {
  const el = document.getElementById("message")
  el.textContent = text
  el.className = type
  setTimeout(() => { el.className = ""; el.textContent = "" }, 1500)
}

// ---------- ВЫХОД ----------

async function logout() {
  try {
    await fetch("http://127.0.0.1:8080/logout", { credentials: "include" })
  } catch {}
  window.location.href = "/"
}

// ---------- ПРИВЕТСТВИЕ ----------

async function loadGreeting() {
  try {
    const res = await fetch("http://127.0.0.1:8080/api/me", { credentials: "include" })
    if (!res.ok) { window.location.href = "/"; return }
    const data = await res.json()
    document.getElementById("greeting").textContent = `Привет, ${data.username}!`
  } catch {
    window.location.href = "/"
  }
}

// ---------- СТАРТ ----------

document.getElementById("logout").addEventListener("click", logout)
loadGreeting()
loadProducts()
updateCartCount()
