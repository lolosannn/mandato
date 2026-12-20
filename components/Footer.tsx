import Link from "next/link";
import { STORE, whatsappLink } from "@/lib/config";
import { ChatIcon } from "./Icons";
import { asset } from "@/lib/asset";
import { CATEGORIES } from "@/lib/products";
import { LEGAL } from "@/lib/legal";

export function Footer() {
  return (
    <>
      <footer className="footer">
        <div className="wrap footer-top">
          <div className="footer-col" style={{ flex: "1.4 1 280px", gap: 20 }}>
            <Link href="/" className="brand" aria-label="Mandato, inicio">
              <img src={asset("/img/logo-colibri.png")} alt="" width={36} height={36} />
              <span>MANDATO</span>
            </Link>
            <p style={{ margin: 0, lineHeight: 1.6, maxWidth: 340 }}>
              {STORE.tagline}. {STORE.years} años vistiendo a hombres que marcan la diferencia. Vestite para destacar de verdad.
            </p>
            <p style={{ margin: 0, lineHeight: 1.6 }}>
              {STORE.addressFull}
              <br />
              {STORE.hours}
            </p>
          </div>
          <div className="footer-col">
            <h2>Tienda</h2>
            {CATEGORIES.map((c) => (
              <Link key={c.id} href={`/tienda?categoria=${c.id}`}>{c.name}</Link>
            ))}
          </div>
          <div className="footer-col">
            <h2>Ayuda</h2>
            <Link href="/ayuda#envios">Envíos y retiro</Link>
            <Link href="/ayuda#cambios">Cambios y devoluciones</Link>
            <Link href="/ayuda#talles">Guía de talles</Link>
            <Link href="/ayuda#pagos">Medios de pago</Link>
            <Link href="/terminos">Términos y condiciones</Link>
            <Link href="/privacidad">Política de privacidad</Link>
            <Link href="/arrepentimiento" className="footer-strong">Botón de arrepentimiento</Link>
          </div>
          <div className="footer-col">
            <h2>Mandato</h2>
            <a href={whatsappLink()} target="_blank" rel="noopener">WhatsApp</a>
            <a href={`https://instagram.com/${STORE.instagram}`} target="_blank" rel="noopener">Instagram</a>
            <a href={STORE.mapsUrl} target="_blank" rel="noopener">Cómo llegar</a>
          </div>
        </div>
        <div className="wrap footer-legal">
          <span>
            {LEGAL.holder} · {LEGAL.taxStatus}{LEGAL.cuit ? ` · CUIT ${LEGAL.cuit}` : ""} · {LEGAL.address}
          </span>
          <a href={LEGAL.consumerUrl} target="_blank" rel="noopener">
            Defensa de las y los consumidores. Para reclamos ingresá acá
          </a>
          {LEGAL.dataFiscalUrl && (
            <a href={LEGAL.dataFiscalUrl} target="_blank" rel="noopener" aria-label="Data Fiscal">
              {LEGAL.dataFiscalImg ? <img src={LEGAL.dataFiscalImg} alt="Data Fiscal" width={48} height={66} /> : "Data Fiscal"}
            </a>
          )}
        </div>
        <div className="wrap footer-bottom">
          <span>© {new Date().getFullYear()} MANDATO®. Todos los derechos reservados.</span>
          <div className="chips">
            <span className="chip">Tarjetas · Mercado Pago</span>
            <span className="chip">Transferencia</span>
            <span className="chip">Envíos a todo el país</span>
          </div>
        </div>
      </footer>
      <a className="wa-float" href={whatsappLink("Hola Mandato! Quería hacer una consulta.")} target="_blank" rel="noopener" aria-label="Escribinos por WhatsApp">
        <ChatIcon size={26} />
      </a>
    </>
  );
}
