# La Tiendita — cliente web

Cliente React + Vite para gestionar inventario y ventas de La Tiendita desde una
interfaz web moderna que consume la API REST.

En Resumen, Chart.js representa ventas por fecha, ingresos por fecha, productos
más vendidos y stock disponible. Los filtros son compartidos con **Generar
análisis**, que solicita recomendaciones al backend bajo demanda. El cliente
presenta carga y errores y conserva el tema al cambiar de vista.

Se utilizó IA generativa como apoyo para implementar, depurar, probar y
documentar esta entrega. El README del backend contiene el diagrama y los
límites de datos entre React, Django, Supabase y Gemini.

## Usuarios y permisos

El cliente está dirigido al personal que gestiona productos y ventas y consulta
el resumen del negocio. Sin sesión, React redirige al inicio de sesión. Con
sesión, React habilita las mismas pantallas para todos los usuarios. La API Django
valida el JWT y concede el mismo acceso a los recursos del negocio a cualquier
usuario autenticado. La aplicación carece de roles de vendedor y administrador
y de permisos por registro. Django Admin es un panel separado, sujeto a los
permisos estándar de Django.

## Cómo usa la API

El usuario inicia sesión con `POST /api/token/`. El cliente conserva los tokens
de forma local para el curso y envía el access token como
`Authorization: Bearer <token>`. Si el access token expira, solicita
`POST /api/token/refresh/` y reintenta la petición una vez. Los endpoints usados
son:

- `GET /api/health/`
- `GET /api/resumen/`
- `POST /api/resumen/analisis/`
- `GET|POST /api/productos/`
- `GET|PATCH|DELETE /api/productos/{id}/`
- `GET|POST /api/ventas/`
- `GET|DELETE /api/ventas/{id}/`

## Requisitos e instalación

Se requiere Node.js compatible con Vite 7 (20.19+ o 22.12+) y una API Django
disponible. Chart.js renderiza los gráficos del resumen.

```bash
npm ci
npm run dev
```

Para usar otro servidor, copia `.env.example` a `.env.local` y ajusta
`VITE_API_URL`.

## Verificar el resumen

1. Inicia sesión en el cliente y visita `/resumen`.
2. Aplica un rango que incluya ventas registradas. Revisa los indicadores,
   los gráficos y los tooltips. Usa **Ver datos** para consultar los valores
   sin depender del gráfico.
3. Aplica un rango sin ventas. Los indicadores de ventas e ingresos quedan en
   cero, mientras el stock sigue mostrando el inventario actual.
4. Alterna el tema y reduce el ancho de la ventana para comprobar el diseño móvil.
5. En **Nueva venta**, comprueba que el selector incluya productos activos
   de las páginas siguientes si existen más de 100.
6. Pulsa **Generar análisis** en Resumen con Gemini configurado en Django.
   Revisa ventas, inventario, stock bajo y sugerencias de reposición. El
   análisis usa las fechas aplicadas y se vuelve a solicitar con el botón.
   La clave de Gemini se configura solo en el backend.

El análisis puede devolver `429` al alcanzar el límite de la aplicación o del
proyecto Free Tier. En ese caso, espera a que se libere la cuota. El resumen,
sus gráficos y las vistas de ventas e inventario siguen disponibles.

`npm test` verifica la carga de 101 productos en dos páginas y el manejo de
un fallo de la API usando respuestas controladas.

## Variables de entorno

- `VITE_API_URL`: URL base de la API, por defecto `http://localhost:8000/api`.
  En producción, `.env.production` apunta a
  `https://prueba-backend2.vercel.app/api`; la variable configurada en Vercel
  puede sobrescribir ese valor.

## Build y despliegue

```bash
npm run build
```

Si el entorno de Windows bloquea la carga de la configuración mediante esbuild,
compila con `npm run build -- --configLoader native`.

Para Vercel selecciona el framework **Vite**, configura la raíz como
`tiendita-client` si corresponde a un monorepo y, si defines
`VITE_API_URL`, usa `https://prueba-backend2.vercel.app/api`. El archivo
`.env.production` provee esa URL de forma predeterminada; `vercel.json` reescribe
las rutas del cliente a `index.html` para que funcione React Router.

URLs:

- Frontend: `https://tiendita-client-jlt1.vercel.app`
- Backend: `https://prueba-backend2.vercel.app/api`
