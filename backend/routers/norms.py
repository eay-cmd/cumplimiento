from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime
from .. import crud, models, schemas, database, auth, utils

router = APIRouter(
    prefix="/norms",
    tags=["norms"],
    responses={404: {"description": "Not found"}},
)

@router.post("/", response_model=schemas.Norma)
def create_norm(
    tipo: str = Form(...),
    codigo: str = Form(...), # Manual Code
    nombre: str = Form(...),
    texto: str = Form(None), # Optional now
    fecha_publicacion: Optional[str] = Form(None), 
    fecha_vigencia: Optional[str] = Form(None),
    organismo_emisor: Optional[str] = Form(None),
    aprobado_por: Optional[str] = Form(None),
    file: Optional[UploadFile] = File(None),
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_active_user)
):
    if current_user.role_name not in ["admin", "gestor"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    file_name = None
    if file:
        file_name = utils.save_upload_file(file)
    
    f_pub = datetime.fromisoformat(fecha_publicacion) if fecha_publicacion else None
    f_vig = datetime.fromisoformat(fecha_vigencia) if fecha_vigencia else None

    # Auto-generate internal code 
    timestamp_code = f"INT-{int(datetime.now().timestamp())}"

    norm_data = schemas.NormaCreate(
        tipo=tipo,
        codigo=codigo,
        codigo_interno=timestamp_code,
        nombre=nombre,
        texto=texto or "",
        fecha_publicacion=f_pub,
        fecha_vigencia=f_vig,
        organismo_emisor=organismo_emisor,
        aprobado_por=aprobado_por
    )
    
    return crud.create_norm(db=db, norm=norm_data, archivo_url=file_name)

@router.put("/{norm_id}", response_model=schemas.Norma)
def update_norm(
    norm_id: int,
    nombre: str = Form(None),
    texto: str = Form(None),
    codigo: str = Form(None), 
    motivo: str = Form(None), # Motivo de edicion
    # ... other fields ...
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_active_user)
):
    if current_user.role_name not in ["admin", "gestor"]:
        raise HTTPException(status_code=403, detail="Not authorized")
        
    update_data = {}
    if nombre: update_data["nombre"] = nombre
    if texto: update_data["texto"] = texto
    if codigo: update_data["codigo"] = codigo
    if motivo: update_data["motivo_edicion"] = motivo
    
    return crud.update_norm(db, norm_id, update_data, current_user.id)

@router.put("/{norm_id}/state")
def update_norm_state(
    norm_id: int, 
    state: str = Form(...), 
    motivo: str = Form(None),
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_active_user)
):
    if current_user.role_name not in ["admin", "gestor"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    try:
        updated_norm = crud.update_norm_state(db, norm_id, state, motivo)
        if not updated_norm:
             raise HTTPException(status_code=404, detail="Norm not found")
        return updated_norm
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/", response_model=List[schemas.Norma])
def read_norms(
    skip: int = 0, 
    limit: int = 100, 
    state: Optional[str] = None, # Filter by state
    db: Session = Depends(database.get_db), 
    current_user: models.User = Depends(auth.get_current_active_user)
):
    # Could filter by state
    # Adding simple filter logic in python since crud is generic
    norms = crud.get_norms(db, skip=skip, limit=limit)
    if state:
        norms = [n for n in norms if n.estado == state]
    return norms

@router.get("/{norm_id}", response_model=schemas.Norma)
def read_norm(norm_id: int, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_active_user)):
    db_norm = crud.get_norm(db, norm_id=norm_id)
    if db_norm is None:
        raise HTTPException(status_code=404, detail="Norm not found")
    return db_norm
