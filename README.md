# Academia Atlas — Frontend (`client/`)

Aplicación SPA en React y Vite para **Academia Atlas**, con consulta pública de planes e inscripción inicial, autenticación por rol sin auto-login, portal de alumno, operación de recepción (check-in con control de aforo/morosidad y pagos) y panel administrativo completo.

## Arquitectura modular

El código fuente sigue separación por dominios con CSS Modules estrictamente co-ubicados (`PascalCase/<Name>.jsx` + `<Name>.module.css`):

- `src/app/`: enrutamiento principal (`App.jsx`), proveedor de sesión (`AuthContext.jsx`) y protección de rutas por rol (`ProtectedRoute.jsx`).
- `src/common/`:
  - `components/layout/`: `Navbar` y `Footer`.
  - `components/ui/`: `Button`, `StatusBadge` y `AlertBanner`.
  - `hooks/`: `useAuth.js`.
  - `services/`: `apiClient.js` (cliente `fetch` con JWT, preservación de códigos HTTP y soporte automático de `FormData` para comprobantes).
  - `utils/`: `formatters.js` (moneda, fechas, turnos y generación de enlaces `wa.me`).
- `src/features/`:
  - `public-enrollment/`: consulta pública de planes/aforo e inscripción inicial.
  - `auth/`: inicio de sesión estándar manual.
  - `students/`: portal de `alumno` (`/mi-cuenta`) y gestión administrativa de alumnos (`/panel/alumnos`).
  - `attendance/`: check-in en recepción con alertas diferenciadas ante bloqueo `403` (morosidad/inactividad) y `409` (aforo completo), tablero de ocupación y selector de fecha.
  - `payments/`: consulta filtrable, registro con carga opcional de comprobante hacia Cloudinary, enlaces `wa.me` y aprobación/rechazo exclusivo para `admin`.
  - `plans/`: CRUD administrativo de planes (`/panel/planes`).
  - `dashboard/`: resumen operativo, aforo del día y panel de morosidad (`/panel`).
  - `NotFound/`: página 404 co-ubicada con retorno al inicio.
- `src/styles/`: tokens de marca y tema claro/oscuro (`colors.css` con `--brand-primary: #0F766E`) y base global (`global.css`).

## Stack tecnológico

- **Frontend:** React 19, Vite 6, React Router 7.
- **Estilos:** CSS Modules co-ubicados, diseño responsive sin scroll horizontal (`≥320px`) y soporte automático claro/oscuro (`prefers-color-scheme`).
- **Calidad:** ESLint 9 (flat config con `react-hooks` y `react-refresh`).

## Variables de entorno

Copia `.env.example` a `.env` y define tus valores locales o de producción:

| Variable | Descripción | Ejemplo |
| :--- | :--- | :--- |
| `VITE_API_URL` | URL base del backend API (sin barra final `/`) | `http://localhost:4000` |
| `VITE_WHATSAPP_NUMBER` | Número internacional de WhatsApp (solo dígitos) para enlaces `wa.me` | `51999999999` |

## Comandos

```bash
npm install      # Instalar dependencias
npm run dev      # Servidor de desarrollo en http://localhost:5173
npm run lint     # Verificación de reglas ESLint
npm run build    # Compilación de producción en dist/
npm run preview  # Vista previa local del build de producción
```

## Rutas implementadas

| Ruta | Roles permitidos | Vista |
| :--- | :--- | :--- |
| `/` | Público | Planes disponibles, resumen de aforo e inscripción inicial |
| `/iniciar-sesion` | Público | Inicio de sesión manual por rol |
| `/mi-cuenta` | `alumno` | Plan asignado, estado de pago/morosidad e historial de asistencias |
| `/recepcion/asistencias` | `recepcion`, `admin` | Check-in con alertas `403`/`409`, aforo por turno e historial por fecha |
| `/recepcion/pagos` | `recepcion`, `admin` | Consulta de pagos, carga de comprobantes, enlaces `wa.me` y revisión (`admin`) |
| `/panel` | `admin` | Reporte resumen, panel de morosidad y aforo del día |
| `/panel/planes` | `admin` | CRUD de planes deportivos |
| `/panel/alumnos` | `admin` | CRUD de alumnos y recordatorios `wa.me` |
| `*` | Público | Página `NotFound` (404) con enlace directo a `/` |

## SEO y despliegue SPA en Vercel

- **SPA Fallback:** `vercel.json` redirige todas las rutas a `/index.html` para evitar errores `404` al recargar rutas del cliente.
- **SEO base:** `index.html` usa `index, follow` y metadatos Open Graph; `public/robots.txt` permite la indexación pública y excluye `/mi-cuenta`, `/recepcion` y `/panel`; `public/sitemap.xml` lista únicamente las rutas públicas. Antes de publicar en un dominio definitivo, reemplaza el marcador `"INGRESAR MANUALMENTE"` en `index.html`, `public/robots.txt` y `public/sitemap.xml`.
- **Integración con el backend:** Configura `VITE_API_URL` en Vercel con la URL desplegada de `api/` (sin barra final `/`), actualiza `CORS_ORIGIN` en el proyecto backend con la URL del frontend y ejecuta un **Redeploy** en el backend.
