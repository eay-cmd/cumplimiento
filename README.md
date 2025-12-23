# Sistema de Gestión de Cumplimiento

Este proyecto es una aplicación web diseñada para gestionar el cumplimiento de normas y tareas dentro de una organización. Permite la administración de usuarios, seguimiento de tareas mediante gráficos de Gantt y visualización de datos en un dashboard interactivo.

## Tecnologías Utilizadas

### Frontend

El frontend está construido con **React** y **Vite**, utilizando una arquitectura moderna basada en componentes.

*   **Framework:** React 19
*   **Build Tool:** Vite
*   **Lenguaje:** JavaScript (JSX)
*   **Enrutamiento:** React Router DOM v7
*   **Estado y Peticiones:** Context API, Axios
*   **Validación de Formularios:** React Hook Form
*   **Visualización de Datos:**
    *   Chart.js / React-Chartjs-2
    *   React Google Charts
    *   Frappe Gantt (para diagramas de Gantt)
    *   React Big Calendar (para calendario de tareas)
*   **Manejo de Fechas:** Moment.js
*   **Estilos e Iconos:** CSS, Lucide React
*   **Exportación de Datos:** XLSX

### Backend

El backend es una API RESTful desarrollada con **Python** y **FastAPI**, enfocada en el rendimiento y la seguridad.

*   **Framework:** FastAPI
*   **Servidor:** Uvicorn
*   **Base de Datos:** SQLite (vía SQLAlchemy ORM)
*   **Validación de Datos:** Pydantic
*   **Autenticación:** OAuth2 con Password Flow (JWT)
*   **Seguridad:** Passlib (Bcrypt), Python-Jose
*   **Manejo de Archivos:** Python-Multipart, Aiofiles

## Funcionalidades Implementadas

### Gestión de Usuarios y Autenticación
*   **Login Seguro:** Autenticación mediante JWT (JSON Web Tokens).
*   **Roles de Usuario:** Sistema de roles (Admin, Usuario) para controlar el acceso a diferentes secciones.
*   **Gestión de Usuarios:** Creación y administración de usuarios (solo para administradores).

### Gestión de Normas
*   **CRUD de Normas:** Funcionalidad para crear, leer, actualizar y eliminar normas de cumplimiento.

### Gestión de Tareas
*   **Seguimiento de Tareas:** Asignación y control de tareas asociadas a normas.
*   **Visualización Gantt:** Vista interactiva de diagrama de Gantt para la planificación de tareas.
*   **Calendario:** Vista de calendario para visualizar plazos y eventos.

### Dashboard y Reportes
*   **Panel de Control:** Gráficos estadísticos para visualizar el estado del cumplimiento y el progreso de las tareas.

### Configuración del Sistema
*   **Ajustes:** Configuración de parámetros del sistema, como la expiración de tokens (solo para administradores).
*   **Subida de Archivos:** Soporte para adjuntar y gestionar archivos.
