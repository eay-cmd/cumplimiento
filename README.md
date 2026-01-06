# Sistema de Gestión de Cumplimiento

Este proyecto es una aplicación web integral diseñada para gestionar y supervisar el cumplimiento de normativas, asignación de tareas, gestión de usuarios y auditoría de accesos (bitácora).

## Objetivo del Proyecto

El objetivo principal es proveer una herramienta centralizada para administradores y usuarios que permita:
- **Gestión de Normas:** Creación y seguimiento de normativas y regulaciones.
- **Gestión de Tareas:** Asignación y monitoreo de tareas relacionadas con el cumplimiento.
- **Control de Acceso:** Gestión de usuarios, roles (Admin, Usuario, etc.) y autenticación segura.
- **Auditoría:** Registro detallado de accesos al sistema y visualización de bitácoras con filtros y exportación.
- **Visualización de Datos:** Dashboards interactivos para el estado del cumplimiento.

## Tecnologías Usadas

### Frontend
- **Framework:** [React 19](https://react.dev/)
- **Build Tool:** [Vite](https://vitejs.dev/)
- **Estilos:** CSS3 Moderno (Variables CSS, Flexbox/Grid)
- **Librerías Principales:**
    - `axios`: Comunicación HTTP con el backend.
    - `react-router-dom`: Navegación y rutas.
    - `chart.js` / `react-chartjs-2`: Visualización de gráficas.
    - `lucide-react`: Iconos.
    - `react-hook-form`: Manejo de formularios.
    - `jwt-decode`: Manejo de tokens JWT.

### Backend
- **Framework:** [FastAPI](https://fastapi.tiangolo.com/) (Python)
- **Base de Datos:** SQLite (Entorno local/Docker) con [SQLAlchemy](https://www.sqlalchemy.org/) como ORM.
- **Autenticación:** OAuth2 co Password Flow y JWT (JSON Web Tokens).
- **Servidor:** Uvicorn.
- **Librerías Principales:**
    - `pydantic`: Validación de datos.
    - `passlib[bcrypt]`: Hashing de contraseñas.
    - `python-jose`: Creación y verificación de tokens.

### Infraestructura
- **Docker & Docker Compose:** Contenerización de servicios para un despliegue unificado.
- **Nginx:** Servidor web para el frontend en producción (dentro del contenedor).

## Flujo de Información

La arquitectura sigue un patrón Cliente-Servidor (SPA - Single Page Application):

1.  **Interacción de Usuario:** El usuario interactúa con la interfaz React en el navegador.
2.  **Solicitudes HTTP:** El frontend envía solicitudes asíncronas (GET, POST, PUT, DELETE) usando Axios hacia la API REST del backend.
    - *Ejemplo:* Al cargar la bitácora, `AccessLogs.jsx` hace un GET a `/logs/`.
3.  **Procesamiento Backend:** FastAPI recibe la solicitud, valida los datos con Pydantic y verifica la autenticación (Token Bearer) si es necesaria.
4.  **Base de Datos:** El backend consulta o modifica la base de datos SQLite a través de SQLAlchemy.
5.  **Respuesta:** El backend retorna los datos en formato JSON, que el frontend procesa y renderiza en la UI.
6.  **Archivos:** Las cargas de archivos se manejan a través de endpoints específicos y se almacenan en el volumen persistence `uploads/`.

## Organización de Carpetas

La estructura del proyecto está dividida claramente entre frontend y backend:

```
cumplimiento/
├── backend/                # Código fuente del Backend (Python/FastAPI)
│   ├── routers/            # Definición de endpoints por módulo (auth, logs, tasks, etc.)
│   ├── auth.py             # Lógica de autenticación y JWT
│   ├── crud.py             # Operaciones de base de datos (Create, Read, Update, Delete)
│   ├── database.py         # Configuración de conexión a SQLite
│   ├── main.py             # Punto de entrada de la aplicación FastAPI
│   ├── models.py           # Modelos de base de datos SQLAlchemy
│   ├── schemas.py          # Esquemas Pydantic para validación
│   └── requirements.txt    # Dependencias de Python
├── frontend/               # Código fuente del Frontend (React/Vite)
│   ├── src/
│   │   ├── api/            # Configuración de Axios
│   │   ├── components/     # Componentes reutilizables UI
│   │   ├── pages/          # Páginas principales (Vistas)
│   │   └── App.jsx         # Componente raíz y rutas
│   ├── package.json        # Dependencias de Node.js
│   └── vite.config.js      # Configuración de Vite
├── uploads/                # Directorio para almacenamiento de archivos (volumen)
└── docker-compose.yml      # Orquestación de contenedores
```

## Instalación y Despliegue

### Requisitos Previos
- Docker y Docker Compose
- *Opcional (para desarrollo local):* Node.js 18+ y Python 3.9+

### Despliegue con Docker (Recomendado)

Esta es la forma más sencilla de levantar todo el entorno.

1.  **Clonar el repositorio:**
    ```bash
    git clone <url-del-repo>
    cd cumplimiento
    ```

2.  **Construir y levantar los contenedores:**
    ```bash
    docker-compose up --build -d
    ```

3.  **Acceder a la aplicación:**
    - Frontend: `http://localhost:8080`
    - Backend API Docs (Swagger): `http://localhost:8000/docs` (Dependiendo de la configuración de puertos en docker-compose, el backend es accesible internamente para el frontend).

### Ejecución Local (Desarrollo)

Si deseas ejecutar los servicios individualmente fuera de Docker:

**1. Backend:**
```bash
cd backend
python -m venv venv
source venv/bin/activate  # En Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
# El backend correrá en http://127.0.0.1:8000
```

**2. Frontend:**
```bash
cd frontend
npm install
npm run dev
# El frontend correrá en http://localhost:5173 (por defecto)
```

> **Nota:** Asegúrate de que la configuración de la URL de la API en el frontend (`src/api/axios.js` o variables de entorno) apunte a `http://localhost:8000` cuando corras localmente.
