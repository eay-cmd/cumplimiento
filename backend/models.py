from sqlalchemy import Boolean, Column, ForeignKey, Integer, String, Text, DateTime, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum
from database import Base

class RoleName(str, enum.Enum):
    ADMIN = "admin"
    GESTOR = "gestor"
    AUDITOR = "auditor" # Note: User requested "Auditor" profile initially, now "Usuario" role behavior defined explicitly. Keeping all.
    USUARIO = "usuario"

class TaskState(str, enum.Enum):
    CREADA = "Creada"
    ASIGNADA = "Asignada"
    SUSPENDIDA = "Suspendida"
    CULMINADA = "Culminada"

class NormaState(str, enum.Enum):
    NUEVA = "Nueva"
    DESESTIMADA = "Desestimada"
    CERRADA = "Cerrada"

class TaskPriority(str, enum.Enum):
    ALTA = "Alta"
    MEDIA = "Media"
    BAJA = "Baja"

class NormaType(str, enum.Enum):
    INTERNA = "Interna"
    EXTERNA = "Externa"

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    role_name = Column(String) # Enum as string for simplicity in SQLite
    cargo = Column(String, nullable=True)
    is_active = Column(Boolean, default=True)

    tasks = relationship("Task", back_populates="responsable")
    deliverables = relationship("TaskDeliverable", back_populates="usuario")

class Norma(Base):
    __tablename__ = "normas"

    id = Column(Integer, primary_key=True, index=True)
    tipo = Column(String) # NormaType
    codigo = Column(String) # Manual code input by user
    codigo_interno = Column(String, unique=True, index=True) # Auto-generated system code
    nombre = Column(String)
    texto = Column(Text)
    fecha_publicacion = Column(DateTime)
    fecha_vigencia = Column(DateTime)
    estado = Column(String, default="Nueva") # NormaState
    motivo_desestimacion = Column(Text, nullable=True)
    
    # Externa specific
    organismo_emisor = Column(String, nullable=True)
    
    # Interna specific
    aprobado_por = Column(String, nullable=True)
    
    # Archivo
    archivo_principal_url = Column(String, nullable=True)
    
    anexos = relationship("NormaAttachment", back_populates="norma")
    cronogramas = relationship("Cronograma", back_populates="norma")

class NormaAttachment(Base):
    __tablename__ = "norma_attachments"

    id = Column(Integer, primary_key=True, index=True)
    norma_id = Column(Integer, ForeignKey("normas.id"))
    task_id = Column(Integer, ForeignKey("tasks.id"), nullable=True) # Linked to task too
    nombre = Column(String)
    archivo_url = Column(String)
    mime_type = Column(String)
    
    norma = relationship("Norma", back_populates="anexos")
    task = relationship("Task")

class Cronograma(Base):
    __tablename__ = "cronogramas"

    id = Column(Integer, primary_key=True, index=True)
    norma_id = Column(Integer, ForeignKey("normas.id"))
    descripcion = Column(String)
    
    norma = relationship("Norma", back_populates="cronogramas")
    tareas = relationship("Task", back_populates="cronograma")

class Task(Base):
    __tablename__ = "tasks"

    id = Column(Integer, primary_key=True, index=True)
    cronograma_id = Column(Integer, ForeignKey("cronogramas.id"))
    responsable_id = Column(Integer, ForeignKey("users.id"))
    
    descripcion = Column(Text)
    fecha_inicio = Column(DateTime)
    fecha_fin = Column(DateTime)
    estado = Column(String, default="Creada") # TaskState
    prioridad = Column(String, default="Media") # TaskPriority
    porcentaje_avance = Column(Integer, default=0)
    comentarios = Column(Text, nullable=True) # General comments
    
    cronograma = relationship("Cronograma", back_populates="tareas")
    responsable = relationship("User", back_populates="tasks")
    entregables = relationship("TaskDeliverable", back_populates="task")
    comunicaciones = relationship("Comunicacion", back_populates="task")
    logs = relationship("TaskLog", back_populates="task")

class TaskLog(Base):
    __tablename__ = "task_logs"

    id = Column(Integer, primary_key=True, index=True)
    task_id = Column(Integer, ForeignKey("tasks.id"))
    usuario_id = Column(Integer, ForeignKey("users.id"))
    fecha = Column(DateTime, default=func.now())
    cambio = Column(String) # Description of change e.g., "Avance updated to 50%"
    comentario_usuario = Column(Text, nullable=True)
    
    task = relationship("Task", back_populates="logs")
    usuario = relationship("User") # To know who made the change

class TaskDeliverable(Base):
    __tablename__ = "task_deliverables"

    id = Column(Integer, primary_key=True, index=True)
    task_id = Column(Integer, ForeignKey("tasks.id"))
    usuario_id = Column(Integer, ForeignKey("users.id"))
    archivo_url = Column(String)
    nombre = Column(String)
    fecha_subida = Column(DateTime, default=func.now())
    
    task = relationship("Task", back_populates="entregables")
    usuario = relationship("User", back_populates="deliverables")

class Comunicacion(Base):
    __tablename__ = "comunicaciones"

    id = Column(Integer, primary_key=True, index=True)
    task_id = Column(Integer, ForeignKey("tasks.id"))
    tipo = Column(String)
    mensaje = Column(Text)
    fecha_envio = Column(DateTime, default=func.now())
    
    task = relationship("Task", back_populates="comunicaciones")

class SystemSetting(Base):
    __tablename__ = "system_settings"

    key = Column(String, primary_key=True, index=True)
    value = Column(String)

class AccessLog(Base):
    __tablename__ = "access_logs"

    id = Column(Integer, primary_key=True, index=True)
    usuario_id = Column(Integer, ForeignKey("users.id"))
    fecha = Column(DateTime, default=func.now())
    ip_address = Column(String)

    usuario = relationship("User")

