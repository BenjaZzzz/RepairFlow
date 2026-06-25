# RepairFlow v2 — Backend

API REST para el sistema de gestión de talleres de reparación.

## Stack

- **Runtime:** Node.js 20 + TypeScript 6
- **Framework:** Express 4
- **ORM:** Prisma 6 + MySQL 8
- **Validación:** Zod 4 (enums en MAYÚSCULAS)
- **Auth:** JWT 7 días + bcryptjs
- **Puerto:** 3001

---

## Docker

La forma recomendada de correr el backend es a través de Docker Compose desde la raíz del repositorio. Ver el [README principal](../README.md).

Para operaciones de base de datos en el contenedor:

```bash
docker compose exec backend npx prisma db push
docker compose exec backend node dist/prisma/seed.js
docker compose exec backend npx prisma studio
```

---

## Desarrollo local

### Requisitos

- Node.js 18+
- MySQL 8 en `localhost:3306`

### Configuración

```bash
cp .env.example .env   # ajusta DATABASE_URL y JWT_SECRET
npm install
npm run db:push
npm run db:seed
npm run dev
```

Variables de entorno:

```env
DATABASE_URL="mysql://root:password@localhost:3306/repairflow_db_v2"
JWT_SECRET="cambia_esto_en_produccion"
JWT_EXPIRES_IN="7d"
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

### Comandos

```bash
npm run dev         # servidor con hot-reload (nodemon)
npm run build       # compila TypeScript → dist/
npm start           # ejecuta dist/server.js
npm run db:push     # sincroniza schema Prisma → MySQL
npm run db:seed     # datos de prueba
npm run db:studio   # Prisma Studio en localhost:5555
```

---

## Estructura

```
src/
├── config/
│   ├── env.ts               # variables de entorno tipadas
│   └── jwt.ts               # configuración JWT
├── middleware/
│   ├── auth.middleware.ts   # verifica token y rol
│   ├── error.middleware.ts  # manejador global de errores
│   └── validation.middleware.ts
├── modules/
│   ├── auth/                # login, perfil, cambio de contraseña
│   ├── clientes/
│   ├── equipos/
│   ├── reparaciones/
│   ├── tecnicos/
│   ├── inventario/
│   ├── facturacion/
│   └── reportes/
├── prisma/
│   ├── prisma.service.ts    # instancia compartida de PrismaClient
│   └── seed.ts              # datos iniciales
├── routes/
│   └── index.ts             # registro central de rutas
├── types/
│   └── express.d.ts         # extensión de tipos (req.user)
├── app.ts                   # configuración Express + CORS + middlewares
└── server.ts                # arranque del servidor
```

Cada módulo sigue el patrón: `controller → service → schema (Zod)`.

---

## Endpoints

### Auth

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/auth/login` | Login → `{ token, usuario }` |
| GET | `/auth/me` | Usuario autenticado |
| PUT | `/auth/profile` | Actualizar nombre/email |
| PUT | `/auth/password` | Cambiar contraseña `{ actual, nuevo }` |

### Módulos (requieren JWT)

Todos exponen `GET /`, `GET /:id`, `POST /`, `PUT /:id`, `DELETE /:id`.

| Prefijo | Recurso |
|---|---|
| `/clientes` | Clientes |
| `/equipos` | Equipos + `GET /estadisticas` |
| `/reparaciones` | Reparaciones + `GET /estadisticas` |
| `/tecnicos` | Técnicos |
| `/inventario` | Productos, movimientos + `GET /estadisticas` |
| `/facturacion` | Facturas + `GET /estadisticas` |
| `/reportes` | Resumen y reportes por módulo |

---

## Modelo de datos

| Modelo | Enums principales |
|---|---|
| `Usuario` | `Rol`: ADMIN, TECNICO, RECEPCION |
| `Cliente` | `TipoCliente`: PARTICULAR, EMPRESA, GOBIERNO |
| `Equipo` | `CategoriaFalla`: BATERIA, PANTALLA, TECLADO… · `EstadoEquipo`: RECIBIDO, EN_TALLER, REPARADO, DEVUELTO |
| `Reparacion` | `EstadoReparacion`: PENDIENTE, DIAGNOSTICO, EN_REPARACION… · `PrioridadReparacion`: BAJA, MEDIA, ALTA, URGENTE |
| `Producto` | `CategoriaProducto`: REPUESTO, ACCESORIO, HERRAMIENTA, CONSUMIBLE, OTRO |
| `Movimiento` | `TipoMovimiento`: ENTRADA, SALIDA, AJUSTE |
| `Factura` | `MetodoPago`: EFECTIVO, TARJETA, TRANSFERENCIA, CHEQUE · `EstadoFactura`: BORRADOR, EMITIDA, PAGADA, CANCELADA |

---

## Usuarios semilla

| Email | Contraseña | Rol |
|---|---|---|
| admin@repairflow.com | 123456 | ADMIN |
| felix@repairflow.com | 123456 | TECNICO |
| recepcion@repairflow.com | 123456 | RECEPCION |
