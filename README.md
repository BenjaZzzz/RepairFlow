# RepairFlow v2

Sistema ERP para talleres de reparación de equipos electrónicos. Administra clientes, equipos, órdenes de reparación, inventario, facturación y reportes desde una sola plataforma.

## Stack

| Capa | Tecnología |
|---|---|
| Backend | Node.js · Express · TypeScript · Prisma · MySQL |
| Frontend | React 19 · Vite · TypeScript · Tailwind CSS v4 · Zustand |
| Infraestructura | Docker · Docker Compose · nginx |

---

## Inicio rápido con Docker

El método recomendado. Solo necesitas Docker Desktop instalado.

```bash
# 1. Clonar
git clone <url-del-repositorio>
cd repairflow-v2

# 2. Configurar variables de entorno
cp .env.example .env
# Edita .env si quieres cambiar las contraseñas

# 3. Levantar los tres servicios
docker compose up --build -d

# 4. Sembrar la base de datos (solo la primera vez)
docker compose exec backend npx prisma db push
docker compose exec backend node dist/prisma/seed.js
```

| Servicio | URL |
|---|---|
| Frontend | http://localhost |
| API | http://localhost:3001/api/v1 |
| Prisma Studio | `docker compose exec backend npx prisma studio` |

Para detener todo: `docker compose down`. Para borrar también los datos: `docker compose down -v`.

---

## Desarrollo local (sin Docker)

### Requisitos

- Node.js ≥ 18
- MySQL 8.0 corriendo en `localhost:3306`
- npm ≥ 9

### Configuración

```bash
# Backend
cp backend/.env.example backend/.env   # edita DATABASE_URL, JWT_SECRET
cd backend && npm install
npm run db:push
npm run db:seed

# Frontend
cd ../frontend && npm install
```

> Copia `frontend/.env.example` a `frontend/.env` si necesitas cambiar la URL de la API.

### Ejecutar

Desde la raíz del monorepo:

```bash
npm install        # instala concurrently
npm run dev        # levanta backend (3001) y frontend (5173) en paralelo
```

O por separado:

```bash
npm run dev:backend    # solo el servidor
npm run dev:frontend   # solo el cliente
```

---

## Usuarios de prueba

| Rol | Email | Contraseña |
|---|---|---|
| Administrador | admin@repairflow.com | 123456 |
| Técnico | felix@repairflow.com | 123456 |
| Recepción | recepcion@repairflow.com | 123456 |

---

## Estructura del proyecto

```
repairflow-v2/
├── docker-compose.yml
├── .env.example
│
├── backend/
│   ├── Dockerfile
│   ├── prisma/
│   │   └── schema.prisma
│   └── src/
│       ├── app.ts
│       ├── server.ts
│       ├── config/          # env.ts, jwt.ts
│       ├── middleware/       # auth, error, validation
│       ├── routes/           # agregador central
│       ├── modules/
│       │   ├── auth/
│       │   ├── clientes/
│       │   ├── equipos/
│       │   ├── reparaciones/
│       │   ├── tecnicos/
│       │   ├── inventario/
│       │   ├── facturacion/
│       │   └── reportes/
│       └── prisma/
│           ├── prisma.service.ts
│           └── seed.ts
│
└── frontend/
    ├── Dockerfile
    ├── nginx.conf
    └── src/
        ├── hooks/            # useBreakpoint
        ├── layout/           # MainLayout, Sidebar, Header
        ├── routes/           # AppRoutes, ProtectedRoute
        ├── services/         # api.ts (Axios + interceptores)
        ├── store/            # auth.store.ts (Zustand)
        ├── types/
        └── modules/
            ├── auth/          # LoginPage
            ├── dashboard/     # DashboardPage
            ├── clientes/      # + SelectorCliente
            ├── equipos/
            ├── reparaciones/
            ├── tecnicos/
            ├── inventario/
            ├── facturacion/
            ├── reportes/
            └── configuracion/
```

Cada módulo sigue la estructura: `components/` · `constants/` · `hooks/` · `pages/` · `services/` · `types/`

---

## API

Base URL: `http://localhost:3001/api/v1`

Todos los endpoints excepto `/auth/login` requieren:
```
Authorization: Bearer <token>
```

| Módulo | Ruta | Operaciones |
|---|---|---|
| Auth | `/auth` | `POST /login`, `GET /me`, `PUT /profile`, `PUT /password` |
| Clientes | `/clientes` | CRUD |
| Equipos | `/equipos` | CRUD + `GET /estadisticas` |
| Reparaciones | `/reparaciones` | CRUD + `GET /estadisticas` |
| Técnicos | `/tecnicos` | CRUD |
| Inventario | `/inventario` | CRUD + movimientos + `GET /estadisticas` |
| Facturación | `/facturacion` | CRUD + `GET /estadisticas` |
| Reportes | `/reportes` | `/resumen`, `/equipos`, `/reparaciones`, `/inventario`, `/clientes`, `/facturacion` |

---

## Roles y permisos

| Sección | ADMIN | TECNICO | RECEPCION |
|---|:---:|:---:|:---:|
| Dashboard | ✅ | ✅ | ✅ |
| Clientes | ✅ | ❌ | ✅ |
| Equipos | ✅ | ✅ | ✅ |
| Reparaciones | ✅ | ✅ | ✅ |
| Inventario | ✅ | ✅ | ❌ |
| Facturación | ✅ | ❌ | ✅ |
| Reportes | ✅ | ❌ | ❌ |
| Técnicos | ✅ | ❌ | ❌ |
| Configuración | ✅ completa | ✅ solo perfil | ✅ solo perfil |

---

## Scripts raíz

```bash
npm run dev              # backend + frontend en paralelo
npm run dev:backend
npm run dev:frontend
npm run build            # compila ambos workspaces
npm run db:push          # sincroniza schema Prisma → MySQL
npm run db:seed          # carga datos iniciales
npm run db:studio        # abre Prisma Studio en localhost:5555
```
