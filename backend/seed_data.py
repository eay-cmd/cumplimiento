from backend.database import SessionLocal, engine
from backend import models, schemas, crud, security

models.Base.metadata.create_all(bind=engine)

def init_db():
    db = SessionLocal()
    
    users = [
        {"username": "admin", "email": "admin@example.com", "password": "admin", "role": "admin", "cargo": "Administrador"},
        {"username": "gestor", "email": "gestor@example.com", "password": "gestor", "role": "gestor", "cargo": "Gerente de Cumplimiento"},
        {"username": "usuario", "email": "usuario@example.com", "password": "usuario", "role": "usuario", "cargo": "Analista"}
    ]

    for u in users:
        db_user = crud.get_user_by_username(db, u["username"])
        if not db_user:
            user_create = schemas.UserCreate(
                username=u["username"],
                email=u["email"],
                password=u["password"],
                role_name=u["role"],
                cargo=u["cargo"]
            )
            crud.create_user(db, user_create)
            print(f"User created: {u['username']}")
    
    db.close()

if __name__ == "__main__":
    init_db()
