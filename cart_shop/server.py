from fastapi import FastAPI, Response, Request
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
from pydantic import BaseModel
import uuid

class UserLogin(BaseModel):
    password: str
    username: str

class User(UserLogin):
    id: str | None = None

class Product(BaseModel):
    id: int
    name: str
    price: float
    description: str

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
    allow_credentials=True,
)

app.mount("/site", StaticFiles(directory="site"), name="site")

# ---------- ПОЛЬЗОВАТЕЛИ ----------
users: list[User] = [
    User(username="test", password="test"),
    User(username="admin", password="1234"),
]

# ---------- ТОВАРЫ ----------
products: list[Product] = [
    Product(id=1, name="Ноутбук", price=79990, description='15.6" экран, 16GB RAM, 512GB SSD'),
    Product(id=2, name="Мышь", price=2490, description="Беспроводная, тихие кнопки, ergo"),
    Product(id=3, name="Клавиатура", price=4590, description="Механическая, RGB-подсветка"),
    Product(id=4, name="Наушники", price=5990, description="Bluetooth 5.3, шумоподавление"),
    Product(id=5, name="Монитор", price=24990, description='27" IPS, 144Hz, 1ms'),
    Product(id=6, name="Веб-камера", price=3990, description="1080p 60fps, встроенный микрофон"),
]

# ---------- СТРАНИЦЫ ----------
@app.get("/")
def serve_index():
    return FileResponse("site/index.html")

@app.get("/shop")
def serve_shop(request: Request):
    if "user_id" not in request.cookies:
        return FileResponse("site/index.html")
    return FileResponse("site/shop.html")

# ---------- API ----------
@app.post("/login")
def login(data: UserLogin, response: Response):
    for u in users:
        if u.username == data.username and u.password == data.password:
            u.id = str(uuid.uuid4())
            response.set_cookie(key="user_id", value=u.id, httponly=True, max_age=3600, path="/")
            response.set_cookie(key="username", value=data.username, httponly=False, max_age=3600, path="/")
            return {"details": "Авторизация прошла успешно!"}
    return {"details": "Пользователь не найден, попробуйте зарегистрироваться!"}

@app.get("/api/products")
def get_products():
    return products

@app.get("/api/me")
def get_me(request: Request):
    if "user_id" in request.cookies:
        return {"username": request.cookies.get("username", "unknown")}
    return JSONResponse(status_code=401, content={"details": "Не авторизован"})


@app.post("/api/cart/add/{product_id}")
def cart_add(product_id: int, request: Request, response: Response):
    ...

@app.post("/api/cart/remove/{product_id}")
def cart_remove(product_id: int, request: Request, response: Response):
    ...
   
@app.post("/api/cart/clear")
def cart_clear(request: Request, response: Response):
    ...

@app.get("/logout")
def logout(request: Request, response: Response):
    if "user_id" in request.cookies:
        response.delete_cookie("user_id", path="/")
        response.delete_cookie("username", path="/")
    return {"response": "Вы вышли из аккаунта..."}

if __name__ == "__main__":
    uvicorn.run("server:app", host="0.0.0.0", port=8080, reload=True)