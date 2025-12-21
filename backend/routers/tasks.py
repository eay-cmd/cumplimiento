from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import List, Optional
from .. import crud, models, schemas, database, auth, utils

router = APIRouter(
    prefix="/tasks",
    tags=["tasks"],
    responses={404: {"description": "Not found"}},
)

@router.post("/cronogramas", response_model=schemas.Cronograma)
def create_cronograma(crono: schemas.CronogramaCreate, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_active_user)):
    if current_user.role_name not in ["admin", "gestor"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    return crud.create_cronograma(db, crono)

@router.post("/", response_model=schemas.Task)
def create_task(task: schemas.TaskCreate, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_active_user)):
    if current_user.role_name not in ["admin", "gestor"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    # Auto-state logic
    if task.responsable_id:
        task.estado = "Asignada"
        
    return crud.create_task(db, task)

@router.put("/{task_id}", response_model=schemas.Task)
def update_task(
    task_id: int, 
    task_update: schemas.TaskUpdate, 
    db: Session = Depends(database.get_db), 
    current_user: models.User = Depends(auth.get_current_active_user)
):
    # Get existing task
    task = crud.get_tasks(db, skip=0, limit=1) # TODO: get_task by id needed in crud
    # Since crud.get_tasks returns list, using db directly here for specific ID check
    db_task = db.query(models.Task).filter(models.Task.id == task_id).first()
    if not db_task:
        raise HTTPException(status_code=404, detail="Task not found")

    # Permissions logic
    is_admin_gestor = current_user.role_name in ["admin", "gestor"]
    is_assigned_user = (db_task.responsable_id == current_user.id)
    
    if not (is_admin_gestor or is_assigned_user):
        raise HTTPException(status_code=403, detail="Not authorized to update this task")
    
    update_data = task_update.model_dump(exclude_unset=True)
    
    # Filter allowed fields for 'usuario' role
    if not is_admin_gestor:
        allowed_fields = {"porcentaje_avance", "comentarios"} # User can only update progress and append comment
        filtered_data = {k: v for k, v in update_data.items() if k in allowed_fields}
        if not filtered_data:
             return db_task # Nothing legal to update
        update_data = filtered_data
    
    return crud.update_task(db, task_id, update_data, user_id=current_user.id)

@router.post("/{task_id}/deliverables")
def upload_deliverable(
    task_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_active_user)
):
    # Check permission
    db_task = db.query(models.Task).filter(models.Task.id == task_id).first()
    if not db_task:
         raise HTTPException(status_code=404, detail="Task not found")
         
    if current_user.role_name not in ["admin", "gestor"] and db_task.responsable_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")

    filename = utils.save_upload_file(file)
    # Log this action?
    # Create NormAttachment linked to Task
    # Need to find norm_id first
    db_cronograma = db.query(models.Cronograma).filter(models.Cronograma.id == db_task.cronograma_id).first()
    norma_id = db_cronograma.norma_id
    
    return crud.create_attachment(
        db=db, 
        norma_id=norma_id, 
        nombre=file.filename, 
        archivo_url=filename, 
        mime_type=file.content_type, 
        task_id=task_id
    )

@router.get("/", response_model=List[schemas.Task])
def read_tasks(skip: int = 0, limit: int = 100, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_active_user)):
    responsable_id = None
    if current_user.role_name == "usuario":
        responsable_id = current_user.id
    tasks = crud.get_tasks(db, skip, limit, responsable_id)
    # Populate helper field norma_info for frontend grouping
    for task in tasks:
        if task.cronograma and task.cronograma.norma:
            task.norma_info = task.cronograma.norma
            
    return tasks

@router.get("/{task_id}", response_model=schemas.Task)
def read_task(task_id: int, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_active_user)):
    task = crud.get_task(db, task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
        
    # Populate helper field if needed, or rely on Pydantic serialization of nested cronograma.norma
    # Schema Task has 'norma_info'. We can populate it manually to match schema expectation
    if task.cronograma and task.cronograma.norma:
        task.norma_info = task.cronograma.norma
        
    return task
