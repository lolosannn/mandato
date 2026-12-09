import type { Metadata } from "next";
import { STORE, whatsappLink } from "@/lib/config";

export const metadata: Metadata = {
  title: "Ayuda",
  description: "Envíos y retiro, cambios y devoluciones, guía de talles y medios de pago.",
};

export default function Ayuda() {
  return (
    <section className="section" style={{ paddingTop: 56 }}>
      <div className="wrap">
        <p className="eyebrow">Ayuda</p>
        <h1 className="display h2" style={{ marginTop: 12 }}>Comprá con tranquilidad</h1>
        <div className="prose">
          <h2 id="envios">Envíos y retiro</h2>
          <p>Podés retirar tu compra sin cargo en {STORE.addressFull} ({STORE.hours}). Te avisamos por WhatsApp cuando esté lista.</p>
          <p>
            Si preferís recibirla en tu casa, elegí envío a domicilio al finalizar la compra y coordinamos el costo y la fecha por{" "}
            <a href={whatsappLink("Hola Mandato! Quería consultar por un envío.")} target="_blank" rel="noopener">WhatsApp</a>.
          </p>

          <h2 id="cambios">Cambios y devoluciones</h2>
          <p>
            Los cambios de talle o color se hacen en el local, con la prenda sin uso y con etiqueta. Acercate y te explicamos las condiciones.
          </p>
          <p>
            Por la Ley de Defensa del Consumidor, en compras online tenés 10 días corridos para arrepentirte de la compra (botón de arrepentimiento).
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
            En la tienda online pagás por transferencia bancaria: al confirmar el pedido te mostramos los datos y nos mandás el comprobante por WhatsApp.
            Si querés pagar con otro medio, elegí "Otro medio de pago" y lo coordinamos por{" "}
            <a href={whatsappLink("Hola Mandato! Quería consultar por los medios de pago.")} target="_blank" rel="noopener">WhatsApp</a>.
          </p>
        </div>
      </div>
    </section>
  );
}
