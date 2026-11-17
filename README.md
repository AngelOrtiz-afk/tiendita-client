# La Tiendita — cliente web

Cliente React + Vite para gestionar inventario y ventas de La Tiendita desde una
interfaz web moderna que consume la API REST.

## Cómo usa la API

El usuario inicia sesión con `POST /api/token/`. El cliente conserva los tokens
de forma local para el curso y envía el access token como
`Authorization: Bearer <token>`. Si el access token expira, solicita
`POST /api/token/refresh/` y reintenta la petición una vez. Los endpoints usados
son:

- `GET /api/health/`
- `GET|POST /api/productos/`
- `GET|PATCH|DELETE /api/productos/{id}/`
- `GET|POST /api/ventas/`
- `GET|DELETE /api/ventas/{id}/`

## Requisitos e instalación

Se requiere Node.js 20 o superior y una API Django disponible.

```bash
npm install
cp .env.example .env
npm run dev
```

En Windows, copia `.env.example` como `.env` desde el explorador o PowerShell.

## Variables de entorno

- `VITE_API_URL`: URL base de la API, por defecto `http://localhost:8000/api`.
  En despliegue: `https://prueba-backend2.vercel.app/api`.

## Build y despliegue

```bash
npm run build
```

Para Vercel selecciona el framework **Vite**, configura la raíz como
`tiendita-client` si corresponde a un monorepo y define `VITE_API_URL` con
`https://prueba-backend2.vercel.app/api`. El archivo `vercel.json` reescribe las
rutas del cliente a `index.html` para que funcione React Router.

URLs:

- Frontend: `https://tiendita-client.vercel.app`
- Backend: `https://prueba-backend2.vercel.app/api`
