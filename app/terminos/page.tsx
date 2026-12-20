import type { Metadata } from "next";
import Link from "next/link";
import { STORE, whatsappLink } from "@/lib/config";
import { money } from "@/lib/format";
import { LEGAL, RETURNS } from "@/lib/legal";
import { CARRIERS, INSTALLMENTS } from "@/lib/shop";
import { getSite } from "@/lib/store";

export const metadata: Metadata = {
  title: "Términos y condiciones",
  description: "Condiciones de compra en la tienda online de MANDATO.",
};

export default async function Terminos() {
  const { shipping: SHIPPING } = await getSite();
  return (
    <section className="section" style={{ paddingTop: 56 }}>
      <div className="wrap">
        <p className="eyebrow">Legales</p>
        <h1 className="display h2" style={{ marginTop: 12 }}>Términos y condiciones</h1>
        <div className="prose">
          <p>Última actualización: {LEGAL.updated}.</p>

          <h2>1. Quiénes somos</h2>
          <p>
            Este sitio es la tienda online de {LEGAL.brand}, de {LEGAL.holder} ({LEGAL.taxStatus}
            {LEGAL.cuit ? `, CUIT ${LEGAL.cuit}` : ""}), con domicilio en {LEGAL.address}. Podés contactarnos por{" "}
            <a href={whatsappLink()} target="_blank" rel="noopener">WhatsApp</a> o en el local ({STORE.hours}).
          </p>
          <p>Al comprar en el sitio aceptás estos términos. Si no estás de acuerdo, no realices la compra.</p>

          <h2>2. Productos, precios y stock</h2>
          <p>
            Los precios están expresados en pesos argentinos y son precios finales. Pueden cambiar sin aviso, pero el precio que
            pagás es el que figura al confirmar la compra. Las fotos son ilustrativas y los colores pueden variar levemente según la pantalla.
          </p>
          <p>
            Las compras están sujetas a disponibilidad de stock. Si después de pagar un producto no está disponible, te ofrecemos
            otro talle o producto, o te devolvemos el total pagado por el mismo medio de pago.
          </p>
          <p>Las promociones y códigos de descuento valen por el plazo y en las condiciones que se indiquen en cada caso.</p>

          <h2>3. Cómo se compra</h2>
          <p>
            Elegís los productos, completás tus datos y la forma de entrega, y pagás. La compra queda confirmada cuando se acredita
            el pago. Te enviamos la confirmación y el número de pedido.
          </p>

          <h2>4. Medios de pago</h2>
          <p>
            Con tarjeta de crédito, débito o dinero en cuenta a través de Mercado Pago, en hasta {INSTALLMENTS.join(" y ")} cuotas
            sin interés según la promoción vigente. El pago se procesa en el sitio de Mercado Pago: nosotros no vemos ni guardamos los
            datos de tu tarjeta. También podés pagar por transferencia bancaria; en ese caso reservamos el pedido mientras
            esperamos el comprobante.
          </p>

          <h2>5. Envíos y retiro</h2>
          <p>
            Enviamos a todo el país por {CARRIERS}. El envío cuesta {money(SHIPPING.cost)} y es gratis en compras de más de{" "}
            {money(SHIPPING.freeFrom)}. Los plazos de entrega dependen del correo y del destino. Te pasamos el número de seguimiento
            cuando despachamos el pedido. También podés retirar sin cargo en {LEGAL.address}.
          </p>
          <p>Revisá que la dirección esté bien escrita: si el paquete vuelve por un dato erróneo, el nuevo envío puede tener costo.</p>

          <h2>6. Cambios</h2>
          <p>
            Tenés {RETURNS.exchangeDays} días corridos desde que recibís la compra para cambiar talle o color, con la prenda sin uso,
            con etiqueta y en su empaque. Los cambios se hacen en el local o coordinándolos por WhatsApp.
          </p>

          <h2>7. Derecho de arrepentimiento</h2>
          <p>
            Por el artículo 34 de la Ley 24.240, podés arrepentirte de la compra dentro de los {RETURNS.withdrawalDays} días corridos
            desde que recibís el producto, sin dar motivos y sin costo. Para hacerlo usá el{" "}
            <Link href="/arrepentimiento">Botón de arrepentimiento</Link>. El producto tiene que estar en el mismo estado en que lo
            recibiste. Los gastos de devolución corren por nuestra cuenta y te reintegramos el total por el mismo medio de pago.
          </p>

          <h2>8. Garantía</h2>
          <p>
            Si un producto tiene una falla de fabricación, escribinos y lo cambiamos o te devolvemos el dinero, según los artículos
            11 y siguientes de la Ley 24.240.
          </p>

          <h2>9. Datos personales</h2>
          <p>Usamos tus datos solo para procesar tu compra. Más detalles en la <Link href="/privacidad">Política de privacidad</Link>.</p>

          <h2>10. Reclamos</h2>
          <p>
            Si tenés un problema con tu compra, escribinos primero y lo resolvemos. También podés hacer un reclamo ante la{" "}
            <a href={LEGAL.consumerUrl} target="_blank" rel="noopener">Ventanilla Única Federal de Defensa del Consumidor</a>.
            Estos términos se rigen por las leyes de la República Argentina.
          </p>
        </div>
      </div>
    </section>
  );
}
