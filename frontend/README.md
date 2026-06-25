# RepairFlow v2 — Frontend

Interfaz de usuario para el sistema de gestión de talleres de reparación.

## Stack

- **Framework:** React 19 + TypeScript 6
- **Build tool:** Vite 8
- **Estilos:** Tailwind CSS 4
- **Estado global:** Zustand 5 (autenticación)
- **Routing:** React Router v7
- **HTTP:** Axios (instancia compartida con interceptores JWT/401)
- **Gráficos:** Recharts 3
- **Formularios:** React Hook Form + Zod
- **Exportación:** xlsx
- **Servidor en Docker:** nginx 1.27
- **Puerto dev:** 5173 · **Puerto Docker:** 80

---

## Docker

La forma recomendada es usar Docker Compose desde la raíz del repositorio. El `Dockerfile` del frontend hace un build multi-etapa: Vite compila los assets y nginx los sirve.

La variable `VITE_API_URL` se inyecta en el build como ARG:

```bash
# Desde la raíz
docker compose up --build frontend
```

Para cambiar la URL de la API en producción, edita el `.env` raíz:

```env
VITE_API_URL=https://api.tudominio.com/api/v1
```

---

## Desarrollo local

### Requisitos

- Node.js 18+
- Backend corriendo en `http://localhost:3001`

### Configuración

```bash
cp .env.example .env   # VITE_API_URL=http://localhost:3001/api/v1
npm install
npm run dev
```

### Comandos

```bash
npm run dev      # servidor de desarrollo con HMR
npm run build    # build de producción (tsc + vite build)
npm run preview  # vista previa del build
npm run lint     # ESLint
```

---

## Estructura

```
src/
├── hooks/
│   └── useBreakpoint.ts       # breakpoints responsive
├── layout/
│   ├── MainLayout.tsx
│   └── components/
│       ├── Header.tsx
│       └── Sidebar.tsx        # navegación con filtro por rol
├── routes/
│   ├── AppRoutes.tsx
│   └── ProtectedRoute.tsx
├── services/
│   └── api.ts                 # Axios con interceptores JWT / 401
├── store/
│   └── auth.store.ts          # Zustand: token, usuario, setAuth, logout
├── types/
│   └── common.types.ts
└── modules/                   # módulos de negocio (ver abajo)
```

---

## Módulos

Cada módulo en `src/modules/` sigue la estructura:

```
modulo/
├── components/   # formularios y tablas
├── constants/    # listas de opciones, columnas
├── hooks/        # estado + llamadas API
├── pages/        # página principal
├── services/     # llamadas a la API
└── types/        # tipos TypeScript
```

| Módulo | Descripción |
|---|---|
| `auth` | LoginPage |
| `dashboard` | KPIs en tiempo real y gráficos de estado/categoría/marca |
| `clientes` | CRUD + `SelectorCliente` (selector reutilizable por otros módulos) |
| `equipos` | CRUD con autocomplete de marca/modelo |
| `reparaciones` | Órdenes con estados, prioridades y costos |
| `tecnicos` | Administración del equipo de técnicos |
| `inventario` | Stock de productos con movimientos de entrada/salida |
| `facturacion` | Facturas con líneas de detalle, ITBIS y descuentos |
| `reportes` | Estadísticas con gráficos y exportación a Excel |
| `configuracion` | Perfil, técnicos, empresa y catálogos del sistema |

---

## Acceso por rol

| Módulo | ADMIN | TECNICO | RECEPCION |
|---|:---:|:---:|:---:|
| Dashboard | ✅ | ✅ | ✅ |
| Equipos | ✅ | ✅ | ✅ |
| Clientes | ✅ | ❌ | ✅ |
| Reparaciones | ✅ | ✅ | ✅ |
| Inventario | ✅ | ✅ | ❌ |
| Técnicos | ✅ | ❌ | ❌ |
| Facturación | ✅ | ❌ | ✅ |
| Reportes | ✅ | ❌ | ❌ |
| Configuración | ✅ completa | ✅ solo perfil | ✅ solo perfil |

---

## Auth

El token JWT y los datos del usuario se almacenan en `localStorage` y se gestionan desde `src/store/auth.store.ts`. El interceptor de respuesta en `src/services/api.ts` ejecuta logout automático ante un `401`.
