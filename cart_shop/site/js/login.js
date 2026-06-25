const btn_login = document.getElementById("login")
const loginform = document.getElementById("loginform")
const messageEl = document.createElement("div")

messageEl.id = "message"
loginform.prepend(messageEl)

async function login() {
  const username = document.getElementById("username").value.trim()
  const password = document.getElementById("password").value.trim()

  if (!username || !password) {
    showMessage("Заполните все поля!", "error")
    return
  }

  const req = {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
    credentials: "include"
  }

  try {
    const response = await fetch("http://127.0.0.1:8080/login", req)
    const data = await response.json()

    if (response.ok && data.details) {
      showMessage(data.details, "success")
      // После успешного входа — переход на витрину товаров
      setTimeout(() => {
        window.location.href = "/shop"
      }, 500)
    } else {
      showMessage(data.details || "Ошибка авторизации", "error")
    }
  } catch (err) {
    showMessage("Ошибка соединения с сервером", "error")
    console.error(err)
  }
}

function showMessage(text, type) {
  messageEl.textContent = text
  messageEl.className = type
}
btn_login.addEventListener("click", login)