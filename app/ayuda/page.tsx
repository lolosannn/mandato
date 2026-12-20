import Link from "next/link";
import type { Metadata } from "next";
import { STORE, whatsappLink } from "@/lib/config";
import { money } from "@/lib/format";
import { CARRIERS, INSTALLMENTS } from "@/lib/shop";
import { getSite } from "@/lib/store";

export const metadata: Metadata = {
  title: "Ayuda",
  description: "Envíos y retiro, cambios y devoluciones, guía de talles y medios de pago.",
};

export default async function Ayuda() {
  const { shipping: SHIPPING, transferPct: TRANSFER_DISCOUNT_PCT } = await getSite();
  return (
    <section className="section" style={{ paddingTop: 56 }}>
      <div className="wrap">
        <p className="eyebrow">Ayuda</p>
        <h1 className="display h2" style={{ marginTop: 12 }}>Comprá con tranquilidad</h1>
        <div className="prose">
          <h2 id="envios">Envíos y retiro</h2>
          <p>
            Enviamos a todo el país por {CARRIERS}. El envío cuesta {money(SHIPPING.cost)} y es <b>gratis en compras de más de {money(SHIPPING.freeFrom)}</b>.
            Cuando despachamos tu pedido te pasamos el número de seguimiento por WhatsApp.
          </p>
          <p>Si preferís, retirás tu compra sin cargo en {STORE.addressFull} ({STORE.hours}). Te avisamos por WhatsApp cuando esté lista.</p>

          <h2 id="cambios">Cambios y devoluciones</h2>
          <p>
            Tenés 30 días desde la compra para cambiar talle o color, con la prenda sin uso y con etiqueta. Podés hacerlo en el local o escribirnos por{" "}
            <a href={whatsappLink("Hola Mandato! Quiero hacer un cambio.")} target="_blank" rel="noopener">WhatsApp</a> y lo coordinamos.
          </p>
          <p>
            Por la Ley de Defensa del Consumidor, en compras online tenés 10 días corridos desde que recibís el producto para arrepentirte
            de la compra, sin costo: usá el <Link href="/arrepentimiento">Botón de arrepentimiento</Link> y te devolvemos el total.
          </p>

          <h2 id="talles">Guía de talles</h2>
          <p>Medidas orientativas del saco. Si tenés dudas, un asesor te ayuda por WhatsApp o en el local.</p>
          <div className="table-scroll">
            <table>
              <thead>
                <tr><th>Talle</th><th>Pecho (cm)</th><th>Cintura (cm)</th><th>Camisa</th></tr>
              </thead>
              <tbody>
                {[
                  ["44", "88–92", "76–80", "38"],
                  ["46", "92–96", "80–84", "39"],
                  ["48", "96–100", "84–88", "40"],
                  ["50", "100–104", "88–92", "41"],
                  ["52", "104–108", "92–96", "42"],
                  ["54", "108–112", "96–100", "43"],
                  ["56", "112–116", "100–104", "44"],
                ].map((r) => (
                  <tr key={r[0]}>{r.map((c, i) => <td key={i}>{c}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2 id="pagos">Medios de pago</h2>
          <p>
            Pagás con tarjeta de crédito o débito, o con dinero en Mercado Pago, en hasta {INSTALLMENTS.join(" y ")} cuotas sin interés.
            El pago se hace en la pantalla segura de Mercado Pago: nosotros nunca vemos los datos de tu tarjeta.
          </p>
          <p>
            También podés pagar por transferencia bancaria{TRANSFER_DISCOUNT_PCT > 0 ? ` con ${TRANSFER_DISCOUNT_PCT}% OFF` : ""}: al confirmar el pedido te mostramos los datos y nos mandás el comprobante por WhatsApp.
          </p>
        </div>
      </div>
    </section>
  );
}
