from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session
from datetime import timedelta
import os

from . import models, schemas, crud, auth, database, security
from .routers import users, norms, tasks, dashboard

models.Base.metadata.create_all(bind=database.engine)

app = FastAPI(title="Sistema de Gestión de Cumplimiento")

# CORS for Frontend
origins = [
    "http://localhost:5173",
    "http://localhost:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/uploads", StaticFiles(directory="/Users/edgardarevalo/Proyectos/cumplimiento/uploads"), name="uploads")

app.include_router(users.router)
app.include_router(norms.router)
app.include_router(tasks.router)
app.include_router(dashboard.router)

@app.post("/token", response_model=schemas.Token)
async def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(database.get_db)):
    user = crud.get_user_by_username(db, username=form_data.username)
    if not user or not security.verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    setting = crud.get_system_setting(db, "token_expire_minutes")
    expire_minutes = int(setting.value) if setting else auth.ACCESS_TOKEN_EXPIRE_MINUTES
    
    access_token_expires = timedelta(minutes=expire_minutes)
    access_token = auth.create_access_token(
        data={"sub": user.username, "role": user.role_name}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

@app.get("/settings/token-expire")
def read_token_expire(db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_active_user)):
    # Any active user can potentially read it? Or just admin? 
    # Logic says Admin usually manages it, but reading might be needed for UI? 
    # Let's restrict to Admin for safety, but if UI needs to show countdown it might be useful.
    # For now, Admin only for configuration page.
    if current_user.role_name != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")
    
    setting = crud.get_system_setting(db, "token_expire_minutes")
    return {"value": int(setting.value) if setting else 30}

@app.put("/settings/token-expire")
def update_token_expire(item: schemas.SettingUpdate, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_active_user)):
    if current_user.role_name != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")
    crud.set_system_setting(db, "token_expire_minutes", str(item.value))
    return {"message": "Updated successfully"}

@app.get("/")
def read_root():
    return {"message": "Bienvenido a la API del Sistema de Gestión de Cumplimiento"}
