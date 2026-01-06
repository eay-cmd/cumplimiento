from sqlalchemy.orm import Session, joinedload
from datetime import datetime
import models, schemas, security

def get_user(db: Session, user_id: int):
    return db.query(models.User).filter(models.User.id == user_id).first()

def get_user_by_username(db: Session, username: str):
    return db.query(models.User).filter(models.User.username == username).first()

def get_user_by_email(db: Session, email: str):
    return db.query(models.User).filter(models.User.email == email).first()

def get_users(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.User).offset(skip).limit(limit).all()

def create_user(db: Session, user: schemas.UserCreate):
    hashed_password = security.get_password_hash(user.password)
    db_user = models.User(
        username=user.username,
        email=user.email,
        hashed_password=hashed_password,
        role_name=user.role_name,
        cargo=user.cargo,
        is_active=user.is_active
    )
    db.add(db_user)
    db.commit()
    db.commit()
    db.commit()
    db.refresh(db_user)
    return db_user

def update_user(db: Session, user_id: int, user_update: schemas.UserUpdate):
    db_user = get_user(db, user_id)
    if not db_user:
        return None
    
    update_data = user_update.model_dump(exclude_unset=True)
    if "password" in update_data:
        update_data["hashed_password"] = security.get_password_hash(update_data.pop("password"))
    
    for key, value in update_data.items():
        setattr(db_user, key, value)
        
    db.commit()
    db.refresh(db_user)
    return db_user

def delete_user(db: Session, user_id: int):
    db_user = get_user(db, user_id)
    if db_user:
        db.delete(db_user)
        db.commit()
    return db_user


# Norms
def create_norm(db: Session, norm: schemas.NormaCreate, archivo_url: str = None):
    db_norm = models.Norma(
        tipo=norm.tipo,
        codigo=norm.codigo,
        codigo_interno=norm.codigo_interno,
        nombre=norm.nombre,
        texto=norm.texto,
        fecha_publicacion=norm.fecha_publicacion,
        fecha_vigencia=norm.fecha_vigencia,
        organismo_emisor=norm.organismo_emisor,
        aprobado_por=norm.aprobado_por,
        estado="Nueva", # Default state per user request (was Vigente)
        archivo_principal_url=archivo_url
    )
    db.add(db_norm)
    db.commit()
    db.refresh(db_norm)
    return db_norm

def get_norms(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Norma).offset(skip).limit(limit).all()

def get_norm(db: Session, norm_id: int):
    return db.query(models.Norma).filter(models.Norma.id == norm_id).first()

def update_norm(db: Session, norm_id: int, norm_update: dict, user_id: int):
    db_norm = get_norm(db, norm_id)
    if not db_norm: return None
    
    changes = []
    for key, value in norm_update.items():
        if key in ["codigo_interno", "id", "estado", "motivo_edicion"]: continue # Protected fields in general update
        old_val = getattr(db_norm, key)
        if str(old_val) != str(value):
            changes.append(f"{key}: {old_val} -> {value}")
        setattr(db_norm, key, value)
    
    db.commit()
    db.refresh(db_norm)
    
    if changes:
        log_msg = ", ".join(changes)
        if "motivo_edicion" in norm_update and norm_update["motivo_edicion"]:
            log_msg += f" | Motivo: {norm_update['motivo_edicion']}"
            
        log_entry = models.NormaLog(
            norma_id=norm_id,
            usuario_id=user_id,
            cambio=log_msg
        )
        db.add(log_entry)
        db.commit()
        
    return db_norm

def create_norm_attachment(db: Session, attachment: schemas.NormaAttachment, task_id: int = None):
    # schema might not match exactly model creation, better utilize args
    pass 

def create_attachment(db: Session, norma_id: int, nombre: str, archivo_url: str, mime_type: str, task_id: int = None):
    db_att = models.NormaAttachment(
        norma_id=norma_id,
        nombre=nombre,
        archivo_url=archivo_url,
        mime_type=mime_type,
        task_id=task_id
    )
    db.add(db_att)
    db.commit()
    db.refresh(db_att)
    return db_att

def update_norm_state(db: Session, norm_id: int, new_state: str, motivo: str = None):
    db_norm = get_norm(db, norm_id)
    if not db_norm: return None
    
    # Validation logic
    if new_state == "Desestimada":
        # Check if tasks exist. If yes, cannot desist? Or tasks must be cancelled?
        # Requirement: "si es que no tiene tareas asignadas"
        task_count = db.query(models.Task).join(models.Cronograma).filter(models.Cronograma.norma_id == norm_id).count()
        if task_count > 0:
            raise ValueError("No se puede desestimar una norma con tareas asignadas.")
        db_norm.motivo_desestimacion = motivo

    if new_state == "Cerrada":
        # Requirement: "si tiene tareas asignadas y todas sus tareas tienen estado culminada"
        tasks = db.query(models.Task).join(models.Cronograma).filter(models.Cronograma.norma_id == norm_id).all()
        if not tasks:
             raise ValueError("No se puede cerrar una norma sin tareas.")
        if any(t.estado != "Culminada" for t in tasks):
             raise ValueError("Todas las tareas deben estar culminadas para cerrar la norma.")

    db_norm.estado = new_state
    db.commit()
    db.refresh(db_norm)
    return db_norm

# Tasks & Cronogramas
def create_cronograma(db: Session, cronograma: schemas.CronogramaCreate):
    db_crono = models.Cronograma(**cronograma.model_dump())

    db.add(db_crono)
    db.commit()
    db.refresh(db_crono)
    return db_crono

def get_task(db: Session, task_id: int):
    return db.query(models.Task).options(
        joinedload(models.Task.logs).joinedload(models.TaskLog.usuario),
        joinedload(models.Task.entregables),
        joinedload(models.Task.cronograma).joinedload(models.Cronograma.norma).joinedload(models.Norma.anexos),
        joinedload(models.Task.responsable)
    ).filter(models.Task.id == task_id).first()

def create_task(db: Session, task: schemas.TaskCreate):
    db_task = models.Task(**task.model_dump())
    db.add(db_task)
    db.commit()
    db.refresh(db_task)
    return db_task

def update_task(db: Session, task_id: int, task_update: dict, user_id: int = None):
    # task_update is a dict of fields to update
    db_task = db.query(models.Task).filter(models.Task.id == task_id).first()
    if db_task:
        changes = []
        for key, value in task_update.items():
            old_val = getattr(db_task, key)
            if str(old_val) != str(value): # Simple string comparison
                changes.append(f"{key}: {old_val} -> {value}")
            setattr(db_task, key, value)
        
        db.commit()
        db.refresh(db_task)
        
        # Create Log if user_id provided
        if user_id and changes:
            log_entry = models.TaskLog(
                task_id=task_id,
                usuario_id=user_id,
                cambio=", ".join(changes),
                comentario_usuario=task_update.get("comentarios") # If specific comment field passed
            )
            db.add(log_entry)
            db.commit()
            
    return db_task

def create_deliverable(db: Session, task_id: int, user_id: int, nombre: str, archivo_url: str):
    db_del = models.TaskDeliverable(
        task_id=task_id,
        usuario_id=user_id,
        nombre=nombre,
        archivo_url=archivo_url
    )
    db.add(db_del)
    db.commit()
    db.refresh(db_del)
    return db_del

def get_tasks(db: Session, skip: int = 0, limit: int = 100, responsable_id: int = None):
    query = db.query(models.Task).options(
        joinedload(models.Task.cronograma).joinedload(models.Cronograma.norma),
        joinedload(models.Task.responsable)
    )
    if responsable_id:
        query = query.filter(models.Task.responsable_id == responsable_id)
    return query.offset(skip).limit(limit).all()

def get_dashboard_stats(db: Session, user: models.User):
    if user.role_name == "usuario":
        # Norms: Assigned tasks & Not Closed
        # We join Task -> Cronograma -> Norma
        # Filter: Task.responsable_id == user.id, Norma.estado != 'Cerrada'
        total_norms = db.query(models.Norma).join(models.Cronograma).join(models.Task).filter(
            models.Task.responsable_id == user.id,
            models.Norma.estado != "Cerrada"
        ).distinct().count()

        # Tasks: Assigned & Not Culminada (Active)
        # User said "tasks that are not closed". Assuming for Tasks means not Culminada ? 
        # Actually usually "Cerrada" is for Norms. For tasks it's "Culminada".
        # But if they want "Total Tasks" to be the workload, it usually implies active ones.
        total_tasks = db.query(models.Task).filter(
            models.Task.responsable_id == user.id,
            models.Task.estado != "Culminada"
        ).count()

        pending_tasks = db.query(models.Task).filter(
            models.Task.responsable_id == user.id,
            models.Task.estado.in_(["Creada", "Asignada", "Pendiente"]) 
            # 'Pendiente' might be a legacy state name or synonym, covering bases. 
            # Schema Enum has: CREADA, ASIGNADA, SUSPENDIDA, CULMINADA. 
        ).count()

        suspended_tasks = db.query(models.Task).filter(
            models.Task.responsable_id == user.id,
            models.Task.estado == "Suspendida"
        ).count()

        completed_tasks = db.query(models.Task).filter(
            models.Task.responsable_id == user.id,
            models.Task.estado == "Culminada"
        ).count()

    else:
        # Global stats
        total_norms = db.query(models.Norma).count()
        total_tasks = db.query(models.Task).count()
        
        pending_tasks = db.query(models.Task).filter(
            models.Task.estado.in_(["Creada", "Asignada", "Pendiente"])
        ).count()
        
        suspended_tasks = db.query(models.Task).filter(
            models.Task.estado == "Suspendida"
        ).count()

        completed_tasks = db.query(models.Task).filter(models.Task.estado == "Culminada").count()
    
    return {
        "total_norms": total_norms,
        "total_tasks": total_tasks,
        "pending_tasks": pending_tasks,
        "suspended_tasks": suspended_tasks,
        "completed_tasks": completed_tasks
    }

def get_system_setting(db: Session, key: str):
    return db.query(models.SystemSetting).filter(models.SystemSetting.key == key).first()

def set_system_setting(db: Session, key: str, value: str):
    setting = db.query(models.SystemSetting).filter(models.SystemSetting.key == key).first()
    if setting:
        setting.value = value
    else:
        setting = models.SystemSetting(key=key, value=value)
        db.add(setting)
    db.commit()
    db.refresh(setting)
    return setting


def create_access_log(db: Session, user_id: int, ip_address: str):
    db_log = models.AccessLog(
        usuario_id=user_id,
        ip_address=ip_address
    )
    db.add(db_log)
    db.commit()
    db.refresh(db_log)
    return db_log


def get_access_logs(db: Session, start_date: datetime = None, end_date: datetime = None, skip: int = 0, limit: int = 100):
    query = db.query(models.AccessLog).options(joinedload(models.AccessLog.usuario))
    
    if start_date:
        query = query.filter(models.AccessLog.fecha >= start_date)
    if end_date:
        query = query.filter(models.AccessLog.fecha <= end_date)
        
    # Order by newest first
    return query.order_by(models.AccessLog.fecha.desc()).offset(skip).limit(limit).all()

