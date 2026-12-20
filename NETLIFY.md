# Subir la web a Netlify (plan gratis)

El repo ya está listo (`netlify.toml`). Son 3 partes: subir la web, conectar Mercado Pago y pasar el dominio.

## 1. Subir la web (10 minutos)

1. Entrar a **app.netlify.com** y crear la cuenta con **GitHub**. Plan **Free**.
2. **Add new site → Import an existing project → GitHub** y elegir el repo **mandato**.
3. En **Branch to deploy** elegir la rama con los últimos cambios (`claude/eloquent-thompson-ifw0q0`, o `main` si se unió).
4. Lo demás lo toma solo del `netlify.toml`. Antes de publicar, en **Environment variables** cargar:

   | Variable | Valor |
   | --- | --- |
   | `NEXT_PUBLIC_SITE_URL` | `https://www.mandato.com.ar` |
   | `NEXT_PUBLIC_WHATSAPP` | `5491166041112` |
   | `TRANSFER_ALIAS` | alias del Banco Provincia |
   | `TRANSFER_CBU` | CBU del Banco Provincia |
   | `TRANSFER_TITULAR` | Rodolfo Ezequiel Barquín |
   | `NEXT_PUBLIC_CUIT` | CUIT de Eze (cuando lo pase) |

5. **Deploy**. Queda en una dirección tipo `mandato-xxxx.netlify.app`. Ese link se le puede mandar a Eze para que la vea.

## Panel de admin

En `/admin` se editan productos (precios, fotos, colores, talles, sin stock, ocultar), ofertas, códigos de descuento, la franja de anuncios, la portada y el costo de envío. Los cambios se ven en la web apenas se guardan.

Para activarlo: en Netlify, **Project configuration → Environment variables**, agregar `ADMIN_PASSWORD` (mínimo 8 caracteres, marcada como secreta) y volver a publicar (**Deploys → Trigger deploy**). Después se entra en `https://www.mandato.com.ar/admin`.

Lo guardado queda en Netlify Blobs (viene gratis con el sitio), con una copia de seguridad cada vez que se guarda.

## 2. Conectar Mercado Pago (videollamada con Eze)

1. Con Eze en su compu: Mercado Pago → **Tus integraciones → Web Mandato → Producción → Credenciales**. Copia el **Access Token**.
2. Él lo pega en Netlify: **Site configuration → Environment variables → Add** `MP_ACCESS_TOKEN`. Marcar **"Contains secret values"**.
3. En Mercado Pago, en la misma aplicación: **Webhooks → Configurar notificaciones**:
   - URL de producción: `https://www.mandato.com.ar/api/mercadopago/webhook`
   - Evento: **Pagos**
   - Guardar y copiar la **clave secreta** que muestra → en Netlify como `MP_WEBHOOK_SECRET`.
4. **Deploys → Trigger deploy** para que tome las variables.
5. Hacer una compra de prueba chica con una tarjeta real y devolverla desde Mercado Pago.

Opcional, para que a Eze le llegue un mail con cada venta: crear cuenta gratis en **resend.com**, sacar una API key y cargar `RESEND_API_KEY` y `ORDER_EMAIL` (el mail de Eze).

## 3. Pasar el dominio (con Eze, desde Trámites a Distancia)

**Antes:** confirmar si Eze usa mails @mandato.com.ar. Si los usa, hay que copiar los registros de mail (MX) de DreamHost a Netlify **antes** de cambiar las delegaciones, o se cortan.

1. En Netlify: **Domain management → Add a domain** → `www.mandato.com.ar` (con www: así queda como principal y Netlify redirige solo la versión sin www). Aceptar **Netlify DNS**. Netlify muestra **4 servidores** (tipo `dns1.p0X.nsone.net`).
2. Agregar también `mandato.ar` como **domain alias**: el `netlify.toml` lo redirige al principal.
3. Eze entra a **Trámites a Distancia → Mis dominios → mandato.com.ar → DELEGAR**:
   - Borrar todas las filas actuales (dreamhost, mitiendanube, www…).
   - **Agregar una nueva delegación** por cada uno de los 4 servidores de Netlify.
   - **EJECUTAR CAMBIOS**.
4. Lo mismo con **mandato.ar**.
5. Esperar entre unos minutos y 24 h. Netlify activa el **HTTPS** solo cuando ve el dominio.

**Después:** dar de baja DreamHost y Tiendanube si Eze los paga. Renovar los dos dominios antes del **17/01/2027**.
