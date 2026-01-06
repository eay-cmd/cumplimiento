from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
from enum import Enum

class RoleName(str, Enum):
    ADMIN = "admin"
    GESTOR = "gestor"
    AUDITOR = "auditor"
    USUARIO = "usuario"

class TaskState(str, Enum):
    CREADA = "Creada"
    ASIGNADA = "Asignada"
    SUSPENDIDA = "Suspendida"
    CULMINADA = "Culminada"

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None
    role: Optional[str] = None

class UserBase(BaseModel):
    username: str
    email: str
    role_name: RoleName
    cargo: Optional[str] = None
    is_active: Optional[bool] = True

class UserCreate(UserBase):
    password: str

class UserUpdate(BaseModel):
    username: Optional[str] = None
    email: Optional[str] = None
    password: Optional[str] = None
    role_name: Optional[RoleName] = None
    cargo: Optional[str] = None
    is_active: Optional[bool] = None

class User(UserBase):
    id: int
    
    class Config:
        from_attributes = True

class NormaAttachment(BaseModel):
    id: int
    nombre: str
    archivo_url: str
    task_id: Optional[int] = None
    
    class Config:
        from_attributes = True

class NormaLog(BaseModel):
    id: int
    fecha: datetime
    cambio: str
    usuario: User
    
    class Config:
        from_attributes = True

class NormaBase(BaseModel):
    tipo: str
    codigo: str # Manual
    nombre: str
    texto: str
    fecha_publicacion: Optional[datetime] = None
    fecha_vigencia: Optional[datetime] = None
    organismo_emisor: Optional[str] = None
    aprobado_por: Optional[str] = None

class NormaCreate(NormaBase):
    codigo_interno: str # System generated

class NormaUpdate(BaseModel):
    nombre: Optional[str] = None
    texto: Optional[str] = None
    fecha_publicacion: Optional[datetime] = None
    fecha_vigencia: Optional[datetime] = None
    organismo_emisor: Optional[str] = None
    aprobado_por: Optional[str] = None
    # Code internal/manual rules handled in logic

class Norma(NormaBase):
    id: int
    codigo_interno: str
    estado: str
    motivo_desestimacion: Optional[str] = None
    archivo_principal_url: Optional[str] = None
    anexos: List[NormaAttachment] = []
    logs: List[NormaLog] = []
    
    class Config:
        from_attributes = True

class TaskLog(BaseModel):
    id: int
    fecha: datetime
    cambio: str
    comentario_usuario: Optional[str] = None
    usuario: User
    
    class Config:
        from_attributes = True

class TaskBase(BaseModel):
    descripcion: str
    fecha_inicio: Optional[datetime] = None
    fecha_fin: Optional[datetime] = None
    prioridad: str = "Media"
    comentarios: Optional[str] = None
    estado: str = "Creada"
    porcentaje_avance: int = 0

class TaskCreate(TaskBase):
    cronograma_id: int
    responsable_id: int

class TaskUpdate(BaseModel):
    estado: Optional[str] = None
    porcentaje_avance: Optional[int] = None
    comentarios: Optional[str] = None
    # Gestor fields
    responsable_id: Optional[int] = None
    prioridad: Optional[str] = None
    fecha_fin: Optional[datetime] = None
    fecha_inicio: Optional[datetime] = None

class Task(TaskBase):
    id: int
    cronograma_id: int
    responsable_id: int
    norma_info: Optional[Norma] = None # Helper field for frontend
    responsable: Optional[User] = None
    logs: List[TaskLog] = []
    
    class Config:
        from_attributes = True

class CronogramaBase(BaseModel):
    descripcion: str
    norma_id: int

class CronogramaCreate(CronogramaBase):
    pass

class Cronograma(CronogramaBase):
    id: int
    tareas: List[Task] = []
    
    class Config:
        from_attributes = True

class SettingUpdate(BaseModel):
    value: int

class AccessLogBase(BaseModel):
    usuario_id: int
    ip_address: str

class AccessLogCreate(AccessLogBase):
    pass

class UserSimple(BaseModel):
    id: int
    username: str
    role_name: str
    
    class Config:
        from_attributes = True

class AccessLog(AccessLogBase):
    id: int
    fecha: datetime
    
    usuario: Optional[UserSimple] = None
    
    class Config:
        from_attributes = True
