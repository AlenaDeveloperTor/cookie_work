# main.py - FastAPI Backend
from typing import Optional
from fastapi import FastAPI, Response, Request, HTTPException, status, Cookie
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

from pydantic import BaseModel
app = FastAPI(title="Session Auth API")
# Настройка CORS

origins = ["*"]
    # Адреса  фронтенда
  

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True, # <--- РАЗРЕШАЕМ ОТПРАВКУ КУКОВ!
    allow_methods=["*"],
    allow_headers=["*"],
)

class UserLogin(BaseModel):
    username: str
    password: str

#  Временное хранилище сессий, дальше будем  использовать Redis
# Ключ: session_id, Значение: user_id 
active_sessions = {}

app.mount("/cookie_session", StaticFiles(directory="."))

@app.get("/")
def serve_index():
    return FileResponse("index.html")

# Эндпоинт для логина
@app.post("/login")
def login(data: UserLogin, request: Request, response: Response):
    # проверка credentials
    if data.username == "user" and data.password == "pass":
        # Генерируем уникальный ID сессии
        import uuid
        session_id = str(uuid.uuid4())

        # Сохраняем сессию на сервере (связываем session_id с пользователем)
        active_sessions[session_id] = data.username 

        # Устанавливаем куку
        response.set_cookie(
            key="session_id",
            value=session_id,
            max_age=3600,   
            path="/"
        )
        return {"message": "Вход упешно выполнен", "username": data.username}
    else:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Невалидные данные")

# Защищенный эндпоинт
@app.get("/protected")
def protected_route(session_id: Optional[str] = Cookie(None)):
    if not session_id or session_id not in active_sessions:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Не аутентифицирован")
    
    username = active_sessions[session_id]
    return {"message": f"Добро пожаловать, {username}! Вы попали на защищенную страницу."}

# Эндпоинт для выхода
@app.post("/logout")
def logout(response: Response, session_id: Optional[str] = Cookie(None)):
    if session_id and session_id in active_sessions:
        del active_sessions[session_id] # Удаляем сессию с сервера
    
    # Удаляем куку из браузера
    response.delete_cookie(key="session_id", httponly=True, secure=False, samesite="None", path="/")
    return {"message": "Выход успешно выполнен"}

if __name__=="__main__":
    import uvicorn
    uvicorn.run("main:app",host="0.0.0.0",port=5500,reload=True)
# Запустите бэкенд: uvicorn main:app --reload --port 8080