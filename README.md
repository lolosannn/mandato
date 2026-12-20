# MANDATO · Tienda online

E-commerce de MANDATO (trajes y moda masculina premium, Alem 131, Monte Grande).
Hecho con Next.js (App Router) y TypeScript, sin base de datos.

## Qué incluye

- **Home** con los valores de la marca, destacados, alquiler, reseñas y ubicación.
- **Tienda** con filtro por categoría y **ficha de producto** (color, talle, cantidad).
- **Carrito** guardado en el navegador.
- **Checkout** con cobro online:
  - entrega: envío a todo el país por Andreani o Correo Argentino ($7.000, gratis en compras de más de $200.000) o retiro gratis en el local;
  - pago: **Mercado Pago** (Checkout Pro: tarjetas, hasta 3 y 6 cuotas sin interés, dinero en cuenta) o transferencia (se muestran alias/CBU);
  - código de descuento `CANAL20` (20% para el canal de WhatsApp);
  - cada venta aprobada llega por mail a Mandato con los datos para armar el envío (opcional, con Resend).
- **Alquiler**: no se reserva nada online. "Reservar mi prueba" muestra una confirmación con la dirección y el horario para que la persona vaya al local.
- **Ayuda** (envíos y retiro, cambios, talles, pagos) y botón flotante de WhatsApp.

## Correr en local

```bash
npm install
cp .env.example .env.local   # completar los datos
npm run dev                  # http://localhost:3000
```

## Dónde se editan las cosas

| Qué | Archivo |
| --- | --- |
| Productos, precios, talles, fotos (y promos con `listPrice`) | `lib/products.ts` (fotos en `public/productos/`) |
| Datos del local, WhatsApp, horarios | `lib/config.ts` y `.env.example` |
| Datos de transferencia | variables `TRANSFER_ALIAS`, `TRANSFER_CBU`, `TRANSFER_TITULAR` |
| Costo de envío, envío gratis, cuotas, descuentos y códigos | `lib/shop.ts` |
| Mercado Pago | variable `MP_ACCESS_TOKEN` (secreta, solo en Vercel) |
| Mail de cada venta | variables `RESEND_API_KEY`, `ORDER_EMAIL`, `RESEND_FROM` |
| Reseñas reales | `lib/reviews.ts` |
| Colores y estilos | `app/globals.css` |

## Deploy

Recomendado: Vercel. Se importa el repo, se cargan las variables de `.env.example` y listo.

## Vista previa en GitHub Pages

El workflow `.github/workflows/pages.yml` publica una versión estática en
`https://<usuario>.github.io/mandato/` en cada push. Como no tiene servidor, ahí solo funciona el pago por transferencia: Mercado Pago necesita el deploy en Vercel. Para activarlo:
**Settings → Pages → Source: GitHub Actions**.
