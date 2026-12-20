import type { Metadata } from "next";
import { whatsappLink } from "@/lib/config";
import { LEGAL } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Política de privacidad",
  description: "Cómo usa MANDATO tus datos personales.",
};

export default function Privacidad() {
  return (
    <section className="section" style={{ paddingTop: 56 }}>
      <div className="wrap">
        <p className="eyebrow">Legales</p>
        <h1 className="display h2" style={{ marginTop: 12 }}>Política de privacidad</h1>
        <div className="prose">
          <p>Última actualización: {LEGAL.updated}.</p>

          <h2>Quién es responsable de tus datos</h2>
          <p>
            {LEGAL.holder} ({LEGAL.brand}){LEGAL.cuit ? `, CUIT ${LEGAL.cuit}` : ""}, con domicilio en {LEGAL.address}.
          </p>

          <h2>Qué datos pedimos y para qué</h2>
          <p>
            Cuando comprás te pedimos nombre, email, teléfono y, si elegís envío, dirección y DNI (lo pide el correo). Los usamos solo
            para procesar tu pedido, hacer el envío, avisarte del estado de tu compra y emitir la factura. No los vendemos ni los
            usamos para publicidad sin tu permiso.
          </p>
          <p>
            Los datos de tu tarjeta los carga y procesa Mercado Pago en su propio sitio: nosotros no los vemos ni los guardamos.
          </p>

          <h2>Con quién los compartimos</h2>
          <p>
            Solo con quienes los necesitan para completar tu compra: Mercado Pago (cobro), Andreani o Correo Argentino (envío) y
            los servicios técnicos que alojan el sitio. Cada uno los usa solo para esa tarea.
          </p>

          <h2>Cookies y almacenamiento</h2>
          <p>
            El sitio guarda tu carrito en tu propio navegador para que no lo pierdas. No usamos cookies de publicidad ni de
            seguimiento. Para saber qué productos interesan más, contamos cuántas veces se abre cada página, sin guardar
            quién la abrió ni ningún dato tuyo.
          </p>

          <h2>Tus derechos</h2>
          <p>
            Podés pedirnos acceso, corrección o eliminación de tus datos en cualquier momento escribiéndonos por{" "}
            <a href={whatsappLink("Hola Mandato! Quiero consultar por mis datos personales.")} target="_blank" rel="noopener">WhatsApp</a>{" "}
            o en el local. El acceso es gratuito en intervalos no menores a seis meses, salvo interés legítimo (art. 14, inc. 3, Ley 25.326).
          </p>
          <p>
            La AGENCIA DE ACCESO A LA INFORMACIÓN PÚBLICA, en su carácter de Órgano de Control de la Ley N° 25.326, tiene la
            atribución de atender las denuncias y reclamos que interpongan quienes resulten afectados en sus derechos por
            incumplimiento de las normas vigentes en materia de protección de datos personales.{" "}
            <a href={LEGAL.aaipUrl} target="_blank" rel="noopener">argentina.gob.ar/aaip</a>
          </p>
        </div>
      </div>
    </section>
  );
}
