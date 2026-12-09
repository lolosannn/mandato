# MANDATO · Tienda online

E-commerce de MANDATO (trajes y moda masculina premium, Alem 131, Monte Grande).
Hecho con Next.js (App Router) y TypeScript, sin base de datos.

## Qué incluye

- **Home** con los valores de la marca, destacados, alquiler, reseñas y ubicación.
- **Tienda** con filtro por categoría y **ficha de producto** (color, talle, cantidad).
- **Carrito** guardado en el navegador.
- **Checkout** sin cobro online:
  - entrega: retiro en el local o envío a domicilio (el costo se coordina por WhatsApp);
  - pago: transferencia (se muestran alias/CBU) u "otro medio de pago", que manda el pedido por WhatsApp.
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
| Reseñas reales | `lib/reviews.ts` |
| Colores y estilos | `app/globals.css` |

## Deploy

Recomendado: Vercel. Se importa el repo, se cargan las variables de `.env.example` y listo.

## Vista previa en GitHub Pages

El workflow `.github/workflows/pages.yml` publica una versión estática en
`https://<usuario>.github.io/mandato/` en cada push. El pedido se arma en el navegador, así que funciona igual que con servidor. Para activarlo:
**Settings → Pages → Source: GitHub Actions**.
