# Subir la web a Cloudflare (plan gratis)

La web corre en **Cloudflare Workers** (gratis, se permite uso comercial). Lo que se
edita desde el panel (productos, portada, fotos, pedidos, visitas) se guarda en
**R2**, el almacenamiento de Cloudflare (gratis hasta 10 GB).

Límites del plan gratis, de sobra para Mandato: 100.000 visitas a páginas por día,
3.000 minutos de armado (build) por mes (cada deploy tarda unos pocos minutos, o sea
varios cientos de deploys por mes) y 10 GB en R2.

## 1. Crear la cuenta y el almacenamiento (una sola vez)

1. Crear la cuenta en **dash.cloudflare.com** (plan **Free**).
2. **R2 Object Storage → Create bucket** → nombre: `mandato-data` → Create.
   (Te pide activar R2 con una tarjeta aunque sea gratis; no cobra nada dentro del plan gratis.)

## 2. Conectar el repo (10 minutos)

1. **Workers & Pages → Create → Import a repository → GitHub** → elegir **mandato**.
2. Configuración:
   - **Project name:** `mandato` (tiene que coincidir con `wrangler.jsonc`)
   - **Production branch:** `main`
   - **Build command:** `npx opennextjs-cloudflare build`
   - **Deploy command:** `npx opennextjs-cloudflare deploy`
   Ojo: Cloudflare a veces completa solo `npm run build` y `npx wrangler deploy`.
   Así **no anda**: hay que poner los dos comandos de arriba (Settings → Build).
3. **Deploy.** Queda en `https://mandato.<tu-cuenta>.workers.dev`.
4. Para no gastar minutos de build con cada cambio: **Settings → Build → Branch control**
   → destildar **Enable non-production branch builds**. Así solo se publica lo que
   llega a `main`.

## 3. Variables secretas

**Settings → Variables and Secrets → Add**, tipo **Secret** (no se ven nunca más
después de guardarlas):

| Variable | Qué es |
| --- | --- |
| `ADMIN_PASSWORD` | contraseña del panel `/admin` (mínimo 8 caracteres) |
| `TRANSFER_ALIAS` | alias del Banco Provincia |
| `TRANSFER_CBU` | CBU |
| `TRANSFER_TITULAR` | titular de la cuenta |
| `MP_ACCESS_TOKEN` | Access Token de producción de Mercado Pago |
| `MP_WEBHOOK_SECRET` | clave secreta de las notificaciones de Mercado Pago |
| `RESEND_API_KEY`, `ORDER_EMAIL` | opcional: mail con cada venta |

Los datos públicos (URL, WhatsApp, horarios, CUIT) están en `.env.production` en el
repo: se cambian ahí y se publican con el próximo deploy.

Después de cargar variables: **Deployments → … → Retry deployment** (o hacer un push a `main`).

## 4. Mercado Pago

En Mercado Pago → **Tus integraciones → Web Mandato → Webhooks**:
- URL de producción: `https://www.mandato.com.ar/api/mercadopago/webhook`
- Evento: **Pagos**
- La clave secreta que muestra → `MP_WEBHOOK_SECRET` en Cloudflare.

Hacer una compra de prueba chica con tarjeta real y devolverla desde Mercado Pago.

## 5. Dominio (con Eze, desde Trámites a Distancia)

Eze no usa mails @mandato.com.ar, así que se puede mover todo sin cuidar registros de mail.

1. En Cloudflare: **Add a domain** → `mandato.com.ar` → plan **Free**. Cloudflare
   muestra **2 servidores** (tipo `xxx.ns.cloudflare.com`).
2. Eze entra a **Trámites a Distancia → Mis dominios → mandato.com.ar → DELEGAR**:
   - Borrar todas las filas actuales (las de Tiendanube / DreamHost).
   - **Agregar una delegación** por cada servidor de Cloudflare.
   - **EJECUTAR CAMBIOS**.
3. Cuando Cloudflare marque el dominio como **Active** (minutos a 24 h): en el Worker
   **mandato → Settings → Domains & Routes → Add → Custom domain**, agregar
   `www.mandato.com.ar` y también `mandato.com.ar`. La versión sin www redirige sola
   a la con www (está en `next.config.ts`).
4. Lo mismo con **mandato.ar** si se usa (también redirige al principal).

Renovar los dominios en NIC.ar antes del **17/01/2027**.

## Publicar cambios

Se trabaja en otra rama y, cuando hay un paquete de cambios listo, se pasa a `main`.
Cada llegada a `main` = un deploy. Así no se gastan builds con cada cambio chiquito.

## Probar en la compu como si fuera Cloudflare

```bash
npm run preview
```
Simula Workers y R2 localmente (los datos quedan en `.wrangler/`, que no se sube).
Para el panel, crear un archivo `.dev.vars` con `ADMIN_PASSWORD=algo-de-prueba`.
