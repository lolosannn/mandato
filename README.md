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
| Mercado Pago | variable `MP_ACCESS_TOKEN` (secreta, solo en Netlify) |
| Mail de cada venta | variables `RESEND_API_KEY`, `ORDER_EMAIL`, `RESEND_FROM` |
| Datos legales (titular, CUIT, Data Fiscal) | `lib/legal.ts` y variables `NEXT_PUBLIC_CUIT`, `NEXT_PUBLIC_DATA_FISCAL_URL` |
| Términos, privacidad y botón de arrepentimiento | `app/terminos`, `app/privacidad`, `app/arrepentimiento` |

## Seguridad

- Cabeceras de seguridad (CSP, HSTS, anti-iframe, etc.) en `next.config.ts`.
- Las APIs limitan intentos por IP, el tamaño de los pedidos y descartan bots (campo trampa).
- Los precios siempre se recalculan en el servidor; el navegador no puede cambiarlos.
- El aviso de pago de Mercado Pago verifica la firma (`MP_WEBHOOK_SECRET`) y vuelve a consultar el pago antes de darlo por bueno.
- Los datos de tarjeta nunca pasan por la web: se cargan en Mercado Pago.
| Reseñas reales | `lib/reviews.ts` |
| Colores y estilos | `app/globals.css` |

## Deploy

Recomendado: **Netlify** (plan gratis, permite uso comercial). Paso a paso en [NETLIFY.md](NETLIFY.md).

## Vista previa en GitHub Pages

El workflow `.github/workflows/pages.yml` publica una versión estática en
`https://<usuario>.github.io/mandato/` en cada push. Como no tiene servidor, ahí solo funciona el pago por transferencia: Mercado Pago necesita el deploy en Netlify. Para activarlo:
**Settings → Pages → Source: GitHub Actions**.
