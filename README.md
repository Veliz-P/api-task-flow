# 📚 API TASK FLOW 📚

Una API simple para gestionar tareas creada solo con el fin de poner en práctica
tecnologías como **TypeScript**, **Node.js**, **Express.js** y **Docker**.

## 🏁 Funcionalidades y características 🏁

- Registro de usuarios.
- Autenticación por JWT token.
- CRUD de tareas.
- Soft delete.
- Paginación de tareas.
- Rate limiting.

## 🟦 Tecnologías 🟦

- Node.js
- Express.js
- TypeScript
- Docker
- PostgreSQL
- Redis

## 🔧 Instalación 🔧

**1.** Clonar el repositorio.

**2.** Crear un archivo `.env` con las siguientes variables de entorno:

```
PORT                 =3000
NODE_ENV             =development
DATABASE_URL         ="postgresql://user-api:secret@localhost:5432/taskflow_db"
ACCESS_TOKEN_SECRET  =access
REFRESH_TOKEN_SECRET =refresh
REDIS_URL            ="redis://localhost:6379"

POSTGRES_PASSWORD    =secret
POSTGRES_USER        =user-api
POSTGRES_DB          =taskflow_db

PGADMIN_DEFAULT_EMAIL       =admin@example.com
PGADMIN_DEFAULT_PASSWORD    =secret
```

**Nota:** Puedes ajustar las variables según tus necesidades,
dependiendo de si decides usar docker o no.

**Si usas docker, solo ejecuta:**

```bash
docker compose up -d
```

**Si no usas docker, aquí continúan las instrucciones :)**

**3.** Instalar dependencias:

```bash
npm install
```

**4.** Aplicar las migraciones:

```bash
npx prisma migrate deploy
```

**Nota:** Verificar que la base de datos y las credenciales sean correctas y existan.

**5.** Generar el cliente de prisma:

```bash
npx prisma generate
```

**6.** Iniciar el servidor de desarrollo:

```bash
npm run dev
```

**Nota:** Verificar que redis esté corriendo en tu equipo.

## 🛣️ Endpoints disponibles 🛣️

BASE URL: `http://localhost:3000/api/v1`

- **AUTENTICACIÓN**:
  - **POST** `/auth/login` - Iniciar sesión.
  - **POST** `/auth/register` - Registrar usuario.
  - **POST** `/auth/verify` - Verificar token.
  - **POST** `/auth/refresh` - Actualizar token.
- **TAREAS**:
  - **GET** `/tasks` - Obtener tareas.
  - **POST** `/tasks` - Crear tarea.
  - **PATCH** `/tasks/:id` - Actualizar tarea por ID.
  - **DELETE** `/tasks/:id` - Eliminar tarea por ID.

Los endpoints de tareas requieren de un token de autenticación tipo `Bearer <token>`.
Por lo tanto, tienes que incluirlo en la cabecera de cada peticióncon el formato:

```JSON
{
  "Authorization": "Bearer <token>"
}
```

## Cosas por mejorar:

- Agregar sistema de caché con Redis.
- Mejorar el cuerpo del atributo `req.user`
- Mejorar validaciones de datos de los `req.body`.
- Crear un frontend que consuma la API.
