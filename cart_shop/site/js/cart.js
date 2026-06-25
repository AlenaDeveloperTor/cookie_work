
//   cart.js — страница корзины
//   Корзина хранится в localStorage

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
  console.log("Корзина в localStorage:", cart)
}

// ---------- ФОРМАТИРОВАНИЕ ----------

function formatPrice(price) {
  return price.toLocaleString("ru-RU") + " ₽"
}

// ---------- ЗАГРУЗКА ТОВАРОВ ДЛЯ ОТОБРАЖЕНИЯ ----------

let products = []

async function loadProducts() {
  try {
    const res = await fetch("http://127.0.0.1:8080/api/products")
    products = await res.json()
    renderCart()
  } catch (err) {
    console.error("Ошибка загрузки товаров:", err)
  }
}

// ---------- ОТОБРАЖЕНИЕ КОРЗИНЫ ----------

function renderCart() {
  const container = document.getElementById("cart-items")
  const totalEl = document.getElementById("cart-total")
  const cart = getCart()

  if (cart.length === 0) {
    container.innerHTML = '<div class="cart-empty">Корзина пуста</div>'
    totalEl.textContent = ""
    return
  }

  // Группируем по ID
  const countMap = {}
  cart.forEach((id) => { countMap[id] = (countMap[id] || 0) + 1 })

  let total = 0
  let html = ""

  Object.entries(countMap).forEach(([idStr, qty]) => {
    const id = Number(idStr)
    const product = products.find((p) => p.id === id)
    if (!product) return

    const subtotal = product.price * qty
    total += subtotal

    html += `
      <div class="cart-item">
        <div class="cart-item-info">
          <span class="cart-item-name">${product.name} × ${qty}</span>
          <span class="cart-item-price">${formatPrice(subtotal)}</span>
        </div>
        <button class="cart-item-remove" onclick="removeFromCart(${id})">×</button>
      </div>
    `
  })

  container.innerHTML = html
  totalEl.textContent = `Итого: ${formatPrice(total)}`
}

// ---------- УДАЛЕНИЕ ИЗ КОРЗИНЫ ----------

function removeFromCart(productId) {
  const cart = getCart()
  const idx = cart.indexOf(productId)
  if (idx !== -1) {
    cart.splice(idx, 1)
    saveCart(cart)
    renderCart()
  }
}

// ---------- ОЧИСТКА КОРЗИНЫ ----------

function clearCart() {
  localStorage.removeItem(CART_KEY)
  renderCart()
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

// ---------- НАВЕШИВАНИЕ СОБЫТИЙ ----------

document.getElementById("logout").addEventListener("click", logout)
document.getElementById("clear-cart").addEventListener("click", clearCart)

// ---------- СТАРТ ----------

loadGreeting()
loadProducts()

loadGreeting()
loadProducts()