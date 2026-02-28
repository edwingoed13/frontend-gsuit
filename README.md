# CEPREUNA GSuite Dashboard

Dashboard administrativo en Vue 3 para gestionar Google Workspace (Admin Directory y Classroom) integrado con el backend Go de CEPREUNA.

## Características

### 🔐 Autenticación
- Login y registro de usuarios locales
- Autenticación JWT con tokens Bearer
- Gestión de sesiones persistentes
- Cambio de contraseña

### 👥 Google Directory (Admin SDK)
- **Gestión de Usuarios**:
  - Listar usuarios con paginación y búsqueda
  - Crear nuevos usuarios en Google Workspace
  - Editar información de usuarios existentes
  - Suspender/reactivar usuarios
  - Eliminar usuarios del dominio

### 🎓 Google Classroom
- **Gestión de Cursos**:
  - Listar todos los cursos
  - Crear nuevos cursos
  - Ver detalles del curso
  - Archivar/reactivar cursos
  - Filtrar por estado (activo, archivado, etc.)

- **Gestión de Estudiantes**:
  - Enrollar estudiantes en cursos
  - Remover estudiantes de cursos
  - Ver cursos de un estudiante
  - Listar estudiantes por curso

- **Gestión de Docentes**:
  - Asignar docentes a cursos
  - Remover docentes de cursos
  - Ver cursos de un docente
  - Listar docentes por curso

### 🔄 Sincronización de Cuentas
- Sincronizar usuarios de Google Workspace a base de datos local
- Búsqueda y filtrado de cuentas sincronizadas
- Visualización de estados (suspendido, archivado, activo)
- Paginación de resultados con DataTables

## Stack Tecnológico

- **Vue 3** - Framework JavaScript progresivo
- **Vite** - Build tool ultra-rápido
- **Vue Router 4** - Enrutamiento SPA
- **Pinia** - State management
- **Axios** - Cliente HTTP
- **Tailwind CSS** - Framework CSS utility-first
- **Headless UI** - Componentes UI accesibles
- **Heroicons** - Iconos SVG

## Requisitos Previos

- Node.js 18+ y npm/yarn
- Backend Go ejecutándose en `http://localhost:8080`
- Credenciales de Google Service Account configuradas en el backend

## Instalación

1. **Clonar el repositorio**
```bash
git clone <tu-repositorio>
cd cepreuna-dashboard
```

2. **Instalar dependencias**
```bash
npm install
```

3. **Configurar variables de entorno**
```bash
cp .env.example .env
```

Edita `.env` con tus valores:
```env
VITE_API_URL=http://localhost:8080
VITE_APP_NAME=CEPREUNA GSuite Dashboard
```

4. **Iniciar el servidor de desarrollo**
```bash
npm run dev
```

El dashboard estará disponible en `http://localhost:5173`

## Scripts Disponibles

```bash
# Servidor de desarrollo
npm run dev

# Compilar para producción
npm run build

# Preview de producción
npm run preview
```

## Estructura del Proyecto

```
cepreuna-dashboard/
├── src/
│   ├── assets/          # Archivos estáticos
│   ├── components/      # Componentes reutilizables
│   ├── layouts/         # Layouts de la aplicación
│   │   └── DashboardLayout.vue
│   ├── router/          # Configuración de rutas
│   │   └── index.js
│   ├── services/        # Servicios y API clients
│   │   └── api.js
│   ├── stores/          # Pinia stores
│   │   └── auth.js
│   ├── views/           # Vistas/Páginas
│   │   ├── auth/        # Login, Register
│   │   ├── classroom/   # Cursos, Estudiantes, Docentes
│   │   └── directory/   # Usuarios, Cuentas
│   ├── App.vue          # Componente raíz
│   ├── main.js          # Entry point
│   └── style.css        # Estilos globales
├── .env.example         # Variables de entorno ejemplo
├── index.html           # HTML template
├── package.json         # Dependencias
├── postcss.config.js    # Configuración PostCSS
├── tailwind.config.js   # Configuración Tailwind
└── vite.config.js       # Configuración Vite
```

## Flujo de Autenticación

1. Usuario ingresa credenciales en `/login`
2. Backend valida y retorna JWT token
3. Token se almacena en `localStorage`
4. Axios interceptor agrega token a todas las peticiones
5. Router guard protege rutas autenticadas
6. Token expira después de 120 minutos

## API Endpoints Utilizados

### Autenticación
- `POST /auth/login` - Iniciar sesión
- `POST /auth/register` - Registrar usuario
- `GET /api/profile` - Obtener perfil

### Google Directory
- `GET /api/directory/users/list` - Listar usuarios
- `POST /api/directory/users/get` - Obtener usuario
- `POST /api/directory/users/insert` - Crear usuario
- `POST /api/directory/users/patch` - Actualizar usuario
- `POST /api/directory/users/delete` - Eliminar usuario
- `POST /api/directory/accounts/sync` - Sincronizar cuentas
- `POST /api/directory/accounts/datatable` - Obtener cuentas paginadas

### Google Classroom
- `POST /api/classroom/courses/create` - Crear curso
- `GET /api/classroom/courses` - Listar cursos
- `GET /api/classroom/courses/:id` - Obtener curso
- `POST /api/classroom/courses/students/create` - Enrollar estudiante
- `POST /api/classroom/courses/students/delete` - Remover estudiante
- `POST /api/classroom/courses/teachers/create` - Asignar docente
- `POST /api/classroom/courses/teachers/delete` - Remover docente

## Configuración de Producción

1. **Compilar el proyecto**
```bash
npm run build
```

2. **Archivos generados en `dist/`**
```bash
dist/
├── assets/       # JS, CSS compilados
├── index.html    # HTML principal
└── favicon.ico   # Favicon
```

3. **Servir con nginx**
```nginx
server {
    listen 80;
    server_name tu-dominio.com;
    root /var/www/cepreuna-dashboard/dist;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api {
        proxy_pass http://backend:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

## Personalización

### Colores y Tema
Modifica `tailwind.config.js` para personalizar colores:

```javascript
theme: {
  extend: {
    colors: {
      primary: colors.indigo,
      secondary: colors.gray,
    }
  }
}
```

### Agregar Nuevas Vistas
1. Crear componente en `src/views/`
2. Agregar ruta en `src/router/index.js`
3. Agregar link en navigation de `DashboardLayout.vue`

### Agregar Nuevos Servicios API
Extiende `src/services/api.js`:

```javascript
export const nuevoServicio = {
  metodo: (params) => api.post('/api/nuevo-endpoint', params)
}
```

## Solución de Problemas

### Error de CORS
Asegúrate de que el backend tenga CORS configurado correctamente o usa el proxy de Vite en desarrollo.

### Token JWT Expirado
El sistema redirige automáticamente a `/login` cuando el token expira.

### Error de Conexión al Backend
Verifica que:
- El backend esté ejecutándose en el puerto correcto
- La variable `VITE_API_URL` esté configurada correctamente
- No haya firewall bloqueando la conexión

## Contribuir

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## Licencia

Proyecto interno de CEPREUNA - Universidad Nacional del Altiplano

## Soporte

Para soporte y preguntas, contactar al equipo de desarrollo de CEPREUNA.