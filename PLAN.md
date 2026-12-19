# Tunik — Plan de producto, arquitectura y entregas

> Decisiones tomadas con las opciones recomendadas (el cliente respondió "hazlo").
> Todo lo marcado como **propuesta** se puede cambiar antes de la entrega correspondiente.

## A. Concepto de producto

**Tunik** es un portal inmobiliario para Armenia (Ereván + Gyumri, Vanadzor, Dilijan y Tsaghkadzor) donde particulares, agentes y agencias publican pisos, casas, terrenos y locales para **vender, alquilar a largo plazo o alquilar por días**, y donde residentes y diáspora buscan con confianza.

| Rol | Objetivo principal | Conversión que buscamos |
|---|---|---|
| Buscador (invitado / registrado) | Encontrar un inmueble real a precio honesto | Contacto (llamada, WhatsApp, mensaje), visita, búsqueda guardada |
| Propietario particular | Vender o alquilar rápido y sin estafas | Anuncio publicado, promoción pagada |
| Agente / agencia | Captar clientes y gestionar muchos anuncios | Suscripción mensual, créditos de promoción |
| Equipo de la plataforma | Mantener la calidad y la confianza | Anuncios moderados, agencias verificadas |

**Personalidad de marca:** tranquila, honesta y clara. Se toman decisiones de mucho dinero, así que nada de estridencias.
**Dirección visual elegida:** *premium sobrio*, con base limpia para buscar y paneles legibles; titulares con serifa y fotografía protagonista en las páginas públicas. Acento color **toba de Ereván** (#9C4A31).

**Modelo de negocio (propuesta):** los particulares publican gratis (hasta 2 anuncios activos) y pagan por destacar; las agencias pagan una suscripción mensual (Start / Pro / Business) con límite de anuncios y créditos de promoción. Los pagos funcionan en modo prueba hasta el lanzamiento.

## B. Roles y permisos

| Acción | Invitado | Registrado | Propietario | Agente | Dueño de agencia | Moderador | Admin | Super admin |
|---|---|---|---|---|---|---|---|---|
| Buscar, ver anuncios activos, mapa | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Guardar anuncios en el dispositivo / comparar | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Guardar en la cuenta, búsquedas con alertas | – | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Enviar consultas y pedir visita | – | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Crear y editar sus anuncios | – | – | ✓ | ✓ | ✓ | – | ✓ | ✓ |
| Ver los contactos de sus anuncios | – | – | ✓ | los suyos | todos los de la agencia | – | ✓ | ✓ |
| Invitar agentes, editar perfil y plan de la agencia | – | – | – | – | ✓ | – | ✓ | ✓ |
| Aprobar o rechazar anuncios, gestionar denuncias | – | – | – | – | – | ✓ | ✓ | ✓ |
| Verificar agencias, gestionar usuarios, planes y reembolsos | – | – | – | – | – | – | ✓ | ✓ |
| Cambiar roles de administración, ajustes de plataforma | – | – | – | – | – | – | – | ✓ |

**Cómo se aplica de verdad:** con *Row Level Security* de PostgreSQL (ver `supabase/migrations`). La interfaz solo oculta botones; la base de datos es la que dice no. Ejemplos ya implementados y probados (`npm run test:db`):
- un propietario no puede publicar directamente: su anuncio entra como `pending_review`;
- si edita el precio, la superficie o la ubicación de un anuncio activo, vuelve a moderación;
- no puede marcarse como "verificado" ni "destacado" (solo el servidor o el personal);
- los pagos solo los escriben funciones del servidor.

**Si un agente deja la agencia:** sus anuncios siguen siendo de la agencia (`agency_id`), se reasignan al dueño de la agencia y el agente pierde el acceso (`agency_members.left_at`). Sus consultas abiertas pasan al dueño.

## C. Mapa del sitio

URLs con prefijo de idioma (`/hy`, `/en`, `/ru`) para que cada idioma sea indexable (hreflang).

**Público (Entrega 1, construido):** Inicio · Búsqueda (lista / mapa / lista + mapa) · Ficha del anuncio · Comparar · Guardados · Ubicaciones → Ciudad → Distrito · Agencias → Agencia · Agente · Hipoteca · Precios de mercado · Vender o alquilar (propietarios) · Tarifas (agencias) · Sobre · Ayuda/FAQ · Contacto · Legales (términos, privacidad, cookies, normas) · 404.
**Público (más adelante):** Obra nueva y ficha de proyecto (E7) · Guías/blog y artículo (E8).
**Cuenta (E2):** entrar / registrarse / recuperar contraseña / verificar email y teléfono · Guardados · Búsquedas y alertas · Mensajes y visitas · Perfil.
**Zona del propietario (E3–E6):** Mis anuncios (activos, pausados, caducados, vendidos) · Crear/editar (asistente por pasos) · Consultas · Promocionar y pagar · Pagos y recibos.
**Panel de agencia (E5–E6):** Resumen · Anuncios con acciones masivas · Importación CSV/XML · Bandeja de contactos · Equipo · Perfil · Plan, créditos y facturación · Estadísticas.
**Administración (E3, E7):** Panel · Cola de moderación · Usuarios y agencias (verificación) · Anuncios · Planes, promociones, pagos y reembolsos · Denuncias · Ubicaciones · Obra nueva · Contenido y portada · Ajustes y tipos de cambio · Registro de auditoría.

**Navegación:** cabecera pública (Comprar, Alquilar, Por días, Ubicaciones, Agencias, Hipoteca + moneda, idioma, guardados y "Publicar anuncio"); en móvil todo pasa a un cajón lateral. Cuenta: menú de usuario. Propietario: pestañas. Agencia y admin: barra lateral (en móvil, cajón).

## D. Especificación por página (resumen)

| Página | Lo primero que se ve | Acciones | Estados |
|---|---|---|---|
| Inicio | Titular, buscador (operación, ciudad, tipo, texto) | Buscar, ver destacados, explorar distritos y regiones | Esqueletos de carga en destacados y estadísticas |
| Búsqueda | Título, recuento, operación, filtros, orden, vista | Filtros en cajón con recuento en vivo, mapa con precios, agrupación, "buscar en esta zona", dibujar área, paginación, copiar enlace | Esqueleto, vacío con "borrar filtros", error con reintentar; todo en la URL |
| Ficha | Galería, **precio, ubicación, habitaciones, superficie, planta**, contacto | Ver teléfono, llamar, WhatsApp, guardar, comparar, compartir, galería a pantalla completa | Esqueleto, "no existe"; barra de contacto fija en móvil |
| Ubicaciones/Ciudad/Distrito | Nombre, carácter del barrio, mediana €/m² | Ver anuncios del lugar por operación | Páginas de aterrizaje SEO |
| Agencia/Agente | Logo, verificación, valoración, equipo | Ver teléfono, ver anuncios | – |
| Hipoteca | Formulario + resultado en vivo | Buscar casas con ese presupuesto | Validación con Zod y mensajes traducidos |

## E. Flujos clave

1. **Búsqueda → contacto:** Inicio → Búsqueda (filtros en la URL) → mover el mapa / dibujar área → ficha → "Ver teléfono" → llamada o WhatsApp. *(E4 añade formulario de consulta y petición de visita que llegan a la bandeja del agente.)*
2. **Búsqueda guardada → alerta (E2+E4):** "Guardar búsqueda" guarda la misma URL → tarea programada diaria busca anuncios nuevos o con bajada de precio → email con enlaces.
3. **Propietario (E3, E6):** registro → verificar teléfono → asistente (tipo, ubicación con pin, datos, fotos desde la cámara, precio) → `pending_review` → moderador aprueba → activo → promocionar → pago → `promoted_until` → aparece arriba.
4. **Agencia (E5):** alta → admin verifica → invita agentes por email → importa CSV/XML con informe de errores por fila.
5. **Contacto entrante (E4–E5):** nuevo → contactado → visita reservada → cerrado / perdido, con notas.
6. **Caducidad (E4):** a los 30 días pasa a `expired`; aviso 3 días antes; renovar o marcar vendido/alquilado.
7. **Denuncia (E3):** usuario denuncia → cola de moderación → se mantiene o se retira (queda en auditoría y el propietario ve el motivo).
8. **Cuenta (E2):** recuperar contraseña, verificación de email (Supabase Auth) y de teléfono por SMS.

## F. Modelo de datos

Implementado en `supabase/migrations/20261219000000_initial_schema.sql` (probado con PostgreSQL + PostGIS embebido).

Tablas: `profiles`, `agencies`, `agency_members`, `locations` (región → ciudad → distrito → calle en una sola tabla con `parent_id`), `new_build_projects`, `listings`, `listing_translations`, `listing_photos`, `price_history`, `saved_listings`, `saved_searches`, `inquiries`, `viewing_requests`, `conversations`, `messages`, `plans`, `subscriptions`, `promotions`, `payments`, `reports`, `reviews`, `exchange_rates`, `notifications`, `blog_posts`, `audit_logs`.

- **Traducciones:** textos del anuncio en `listing_translations` (una fila por idioma); textos cortos de referencia (nombres de distritos, planes) en `jsonb` `{"hy","en","ru"}`.
- **Precios y moneda:** se guarda el precio tal como lo escribe el propietario (`price` + `currency`) y un `price_usd` normalizado para filtrar y ordenar, recalculado por un disparador con el último tipo de cambio de `exchange_rates`.
- **Coordenadas:** `geography(point)` de PostGIS. Hay dos puntos: `location` (exacto, privado) y `approx_location` (desplazado unos 150 m, público). La vista `listings_public` solo expone el exacto si el propietario lo permite.
- **Estados del anuncio:** `draft → pending_review → active ⇄ paused → expired / sold / rented / rejected / removed`.
- **Búsqueda geográfica:** índice GiST + función `search_listings()` que combina filtros, rectángulo del mapa (`&&`) y polígono dibujado (`ST_Covers`). Texto con `tsvector`. No hace falta un buscador externo hasta cientos de miles de anuncios.

## G. Arquitectura

```
 Navegador (React + Chakra UI, Vite)
   │  TanStack Query
   ├──────────────► Supabase (PostgreSQL + PostGIS, Auth, Storage, RLS)
   │                    ▲
   │                    │ service role
   └──► Vercel ── /api/* funciones de servidor ──► pagos (webhooks), email, SMS, importaciones
          │            ▲
          │            └── Vercel Cron: alertas, caducidad, tipo de cambio (CBA), sitemap
          └── CDN: archivos estáticos  ·  Teselas del mapa: CARTO/OSM → MapTiler en producción
```

| Pieza | Elección | Por qué | Coste |
|---|---|---|---|
| Base de datos, auth, archivos | **Supabase** | PostgreSQL con PostGIS, RLS y Auth en un solo servicio | Gratis para desarrollo; Pro 25 $/mes en producción (copias diarias) |
| Lógica de servidor | **Vercel Functions** (`/api`) | Mismo repositorio y despliegue | Incluido en Hobby; Pro 20 $/mes si es comercial |
| Mapas | **Leaflet + OpenStreetMap** (CARTO ahora, MapTiler en producción) | OSM tiene buena cobertura de calles en Armenia; Google Maps es más caro y no aporta más aquí. Yandex cubre bien pero complica la licencia | 0 $ hoy; MapTiler gratis hasta 100k cargas/mes |
| Geocodificación | Nominatim (desarrollo) → MapTiler Geocoding | Direcciones armenias en armenio/ruso/inglés | Incluido en MapTiler |
| Fotos | Supabase Storage + transformaciones de imagen; EXIF/GPS eliminado en el servidor al subir | Seguridad y privacidad | Incluido en Pro |
| Email | **Resend** | Simple, buen dominio de envío | Gratis 3.000/mes |
| SMS (verificar teléfono) | Twilio Verify (alternativa local a evaluar) | Funciona con números armenios | ~0,05 $/verificación |
| Pagos | **Por decidir con la empresa registrada:** Stripe **no** está disponible para empresas armenias; opciones locales: Ameriabank vPOS, ArCa, Idram, Telcell | Hay que confirmar con el banco del cliente | Comisión 1,5–3 % aprox. |
| Tareas programadas | Vercel Cron → `/api/cron/*` protegidas con `CRON_SECRET` | Sin servidores extra | Incluido |

**SEO (importante):** una app de Vite se pinta en el navegador; Google ejecuta JavaScript, pero tarda más y otros buscadores o redes sociales a menudo no lo hacen. Ya está hecho: URLs por idioma, `title`/`description`/`og` únicos por página, `hreflang`, canónicas para páginas de filtros, datos estructurados (schema.org) y `sitemap.xml` generado en el servidor. **Recomendación para la Entrega 8:** pasar a **React Router en modo framework con renderizado en servidor en Vercel**. Es la misma librería de rutas que ya usamos, así que el cambio es pequeño, y las fichas y páginas de ubicación llegarían a Google con el HTML completo. *Esto cambia el stack, así que pediré aprobación antes de hacerlo.*

**Entornos:** local (`npm run dev`, datos de ejemplo) · preview (una URL de Vercel por rama + base de datos de pruebas de Supabase) · producción (rama `main` + base de datos de producción). Dos bases de datos separadas para que una prueba nunca toque datos reales.

## H. Sistema de diseño (en `src/theme/index.ts`)

- **Colores:** toba (acento) `#9C4A31` (50 `#FBF3EF` … 900 `#3F1F16`); tinta (neutros cálidos) `#1B1917` … `#F7F5F1`; fondo `#FAF8F4`; superficie `#FFFFFF`; pino (confianza) `#256649`. Semánticos: éxito `#2F7D5B`, aviso `#B7791F`, error `#B42318`, info `#2B6CB0`. Estados del anuncio: nuevo `#2B6CB0`, bajada de precio `#2F7D5B`, verificado `#256649`, destacado `#9C4A31`, vendido/alquilado `#575249`.
- **Tipografía:** Noto Serif (titulares) y Noto Sans (texto), cada una con su versión armenia: cubren armenio, latín y cirílico con el mismo estilo. Escala: display 36/56, h1 30/40, h2 24/30, h3 18, cuerpo 16, pequeño 14, mínimo 12.
- **Espaciado:** escala de 4 px de Chakra; secciones de 40–64 px. **Contenedor:** 1280 px (`7xl`); la búsqueda dividida usa el ancho completo.
- **Radios:** 4 / 6 / 10 / 14 px (sin tarjetas exageradamente redondeadas). **Sombras:** 4 niveles suaves y cálidos.
- **Componentes:** botones (sólido toba, contorno, fantasma), chips de selección, selects nativos (mejor en móvil), cajón de filtros con recuento en vivo, tarjetas de anuncio (cuadrícula, fila y emergente del mapa), insignias, marcadores de precio y grupos en el mapa, tablas con desplazamiento interno.
- **Puntos de corte:** 480 / 768 / 1024 / 1280 / 1536 px. Diseñado primero para móvil.
- **Estados:** foco visible (contorno toba de 2 px), esqueletos de carga, vacío, error y éxito (avisos).
- **Modo oscuro:** no en las páginas públicas; vale la pena solo para los paneles (E5), como opción.

## I. Componentes

- **Comunes:** `SafeImage` (carga diferida, fundido, `srcset`, respaldo), `Seo`, `EmptyState`, `ErrorState`, `ListingSkeleton`, `Toaster`, `Logo`.
- **Diseño:** `PublicLayout` (idioma, banner de datos de ejemplo, enlace para saltar al contenido), `Header` (con `LanguageMenu` y `CurrencySwitcher`), `Footer`, `CompareTray`, `RouteError`. *(E2+: AccountLayout, OwnerLayout, AgencyLayout, AdminLayout.)*
- **Dominio:** `ListingCard`, `ListingBadges`, `PriceTag`, `SaveButton`, `CompareButton`, `Gallery`, `FloorPlan`, `PriceHistoryChart`, `ContactCard`/`PhoneReveal`, `FilterPanel`, `MapView` (precios, agrupación, área dibujada, círculo aproximado), `useSearchState` (estado en la URL). *(Más adelante: ListingWizard, PhotoUploader, LocationPicker, LeadInbox, DataTable, StatCard, ModerationItem, ViewingRequestForm.)*

## J. Plan de entregas

| # | Contenido | Estado |
|---|---|---|
| **1** | Sistema de diseño, inicio, búsqueda (lista + mapa + dibujo), ficha, ubicaciones, agencias, hipoteca, mercado, comparar, guardados en el dispositivo, páginas informativas y legales (borrador), 3 idiomas, 2 monedas, esquema de base de datos con RLS, sitemap, pruebas, despliegue | **Hecha** |
| 2 | Supabase conectado (datos reales en vez de los de ejemplo), registro y entrada, guardados y búsquedas en la cuenta | Siguiente |
| 3 | Asistente de publicación con fotos (cámara del móvil, progreso, reordenar), pin en el mapa, cola de moderación | |
| 4 | Consultas, peticiones de visita, mensajes, alertas por email, caducidad | |
| 5 | Cuentas de agencia, equipo, bandeja de contactos, importación CSV/XML | |
| 6 | Planes, promociones y pagos (modo prueba, incluidos pagos fallidos y reembolsos) | |
| 7 | Administración completa, estadísticas, historial de precios real, obra nueva | |
| 8 | Contenido en los 3 idiomas, SEO con renderizado en servidor, rendimiento, accesibilidad, lista de lanzamiento, pagos reales | |

Cada entrega termina con un despliegue en Vercel para revisar.

## Pendiente de confirmar por el cliente

1. Nombre definitivo (Tunik es provisional) y dominio.
2. Proveedor de pago según el banco de la empresa (Stripe no admite empresas de Armenia).
3. Precios de los planes y de las promociones.
4. Quién redacta y revisa los textos en armenio y ruso (los actuales son de ejemplo) y los textos legales (necesitan un abogado).
