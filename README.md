# Tunik — portal inmobiliario para Armenia

Pisos, casas, terrenos y locales en venta, alquiler y alquiler por días. React + TypeScript + Vite + Chakra UI v3, con Supabase (PostgreSQL + PostGIS) como backend y despliegue en Vercel.

> **Entrega 1.** La web pública funciona completa con **datos de ejemplo** (anuncios, agencias y estadísticas inventados, marcados como `isSample` y con un aviso visible). El esquema de la base de datos ya está escrito y probado; se conecta en la Entrega 2. Ver [PLAN.md](PLAN.md).

## Qué incluye

- Inicio, búsqueda con filtros (todo en la URL: se puede compartir y el botón Atrás funciona), vista de lista, de mapa o dividida, marcadores con precio, agrupación, "buscar en esta zona" y **dibujar un área** en el mapa.
- Ficha del anuncio: galería a pantalla completa, datos clave primero, plano, mapa (zona aproximada o dirección exacta), sitios cercanos, historial de precio, hipoteca estimada, teléfono que se muestra al pulsar y barra de contacto fija en móvil.
- Ubicaciones (ciudad y distrito), agencias y agentes, calculadora de hipoteca, precios por distrito, comparador (hasta 4) y guardados en el dispositivo.
- Armenio, inglés y ruso (URLs `/hy`, `/en`, `/ru`); precios en USD o AMD.
- SEO: títulos y descripciones por página, `hreflang`, canónicas, schema.org, `sitemap.xml` y `robots.txt`.

## Ejecutar en tu ordenador

Necesitas [Node.js 22](https://nodejs.org).

```bash
npm install
npm run dev          # abre http://localhost:5173
```

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Comprueba los tipos y genera la versión de producción en `dist/` |
| `npm run preview` | Sirve `dist/` para probarla |
| `npm test` | Pruebas unitarias y de componentes (Vitest) |
| `npm run test:db` | Ejecuta la migración en un PostgreSQL + PostGIS embebido y comprueba las reglas de seguridad |
| `npm run typecheck` / `npm run lint` | Tipos (TypeScript estricto) y linter (oxlint) |
| `npm run seed:sql` | Genera `supabase/seed/seed.sql` con los datos de ejemplo |

## Variables de entorno

Copia `.env.example` a `.env.local`. **Regla de oro:** lo que empieza por `VITE_` acaba dentro del código que descarga el navegador, así que solo puede ser información pública. Las claves secretas (Supabase service role, pagos, email) van **sin** `VITE_` y solo las leen las funciones de `/api` en Vercel. Nunca se suben a GitHub (`.env*` está en `.gitignore`).

En la Entrega 1 no hace falta ninguna variable para que funcione.

## Publicar en Vercel (paso a paso)

1. **GitHub.** Crea un repositorio vacío llamado `tunik` en github.com (botón *New*). Después, en la carpeta del proyecto:
   ```bash
   git init
   git add .
   git commit -m "Tunik: entrega 1"
   git branch -M main
   git remote add origin https://github.com/TU_USUARIO/tunik.git
   git push -u origin main
   ```
2. **Vercel.** Entra en vercel.com con tu cuenta de GitHub → *Add New… → Project* → elige `tunik` → *Import*.
   Vercel detecta **Vite** solo. Deja *Build Command* `npm run build` y *Output Directory* `dist`. Pulsa **Deploy**.
3. **Comprueba** la URL que te da (algo como `tunik-xxxx.vercel.app`): abre una ficha y recarga la página. Gracias a `vercel.json` las rutas directas no dan 404, y `/sitemap.xml` lo genera la función `api/sitemap.ts`.
4. **Variables (opcional ahora):** *Settings → Environment Variables*. Pon `VITE_SITE_URL` y `SITE_URL` con tu URL final. Puedes darles valores distintos para *Preview* y *Production*.
5. **Cómo funcionan los despliegues:** cada `git push` a otra rama crea una URL de *preview* propia para revisar; al fusionar con `main` se actualiza producción.
6. **Dominio propio:** *Settings → Domains → Add*, y en tu registrador crea los registros DNS que te indique Vercel (normalmente un `A` a `76.76.21.21` y un `CNAME` `www` → `cname.vercel-dns.com`). Después cambia la URL de `public/robots.txt`.
7. **Google Search Console:** añade el dominio, verifícalo con el registro DNS TXT que te dan y en *Sitemaps* envía `https://tu-dominio/sitemap.xml`.

## Base de datos (Entrega 2)

1. Crea **dos proyectos** en supabase.com: `tunik-preview` (pruebas) y `tunik-prod`. Así, una prueba nunca toca datos reales.
2. En cada uno: *Database → Extensions* → activa **postgis**.
3. *SQL Editor* → pega y ejecuta `supabase/migrations/20261219000000_initial_schema.sql`. Crea las tablas, las reglas de seguridad por fila (RLS), la función de búsqueda y el bucket de fotos.
4. Solo en `tunik-preview`: `npm run seed:sql` y ejecuta `supabase/seed/seed.sql`. Para borrar los datos de ejemplo: `delete from auth.users where email like '%@sample.tunik';`.
5. *Project Settings → API*: copia la **URL** y la **anon key** (son públicas; la seguridad la pone RLS) a `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` en Vercel. La **service_role key** es secreta: solo como `SUPABASE_SERVICE_ROLE_KEY`, nunca con `VITE_`.

**Copias de seguridad:** Supabase Pro (25 $/mes) hace copias diarias y permite restaurar a un momento concreto con un complemento. **Errores y monitorización:** Sentry (gratis hasta 5.000 errores/mes) y Vercel Analytics.

## Estructura

```
src/
  app/          proveedores (Chakra, TanStack Query, router)
  components/   common/ (imagen, SEO, estados), layout/ (cabecera, pie, comparador)
  features/     search/ (filtros, estado en URL), map/, listings/ (tarjeta, galería, contacto…)
  pages/public/ páginas
  routes/       rutas con prefijo de idioma y carga diferida
  services/     api.ts — única puerta a los datos (hoy de ejemplo, mañana Supabase)
  data/         DATOS DE EJEMPLO (borrar al conectar Supabase)
  i18n/         hy, en, ru
  theme/        tokens de diseño
  utils/        moneda, hipoteca, geometría
api/            funciones de servidor de Vercel (sitemap)
supabase/       migraciones y semilla
scripts/        generador de semilla y prueba de la base de datos
```

## Créditos de las imágenes de ejemplo

Fotos de [Unsplash](https://unsplash.com) (licencia Unsplash), enlazadas solo para la demo. Mapa © OpenStreetMap contributors © CARTO; satélite © Esri, Maxar, Earthstar Geographics.
