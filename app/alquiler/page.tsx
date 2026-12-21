import type { Metadata } from "next";
import { getSite } from "@/lib/store";
import { STORE } from "@/lib/config";
import { ProductCard } from "@/components/ProductCard";
import { HowToGetThere, RentalVisit } from "@/components/RentalVisit";
import { whatsappLink } from "@/lib/config";
import { ChatIcon } from "@/components/Icons";
import { asset } from "@/lib/asset";

export const metadata: Metadata = {
  title: "Alquiler de trajes",
  description: `Alquiler de trajes para casamientos, graduaciones y eventos en ${STORE.address}. Probalo en el local.`,
};

export default async function Alquiler() {
  const rentals = (await getSite()).products.filter((p) => p.rentalOnly && !p.hidden);
  return (
    <>
      <section className="split">
        <div className="split-body">
          <p className="eyebrow">Alquiler de trajes</p>
          <h1 className="display h1">
            Llegá impecable a <em>tu gran día.</em>
          </h1>
          <p className="lead">
            Casamientos, graduaciones, fiestas y eventos de empresa. Vení al local, probate los trajes y elegí el tuyo con un asesor. No hace falta reservar. Te contamos todas las condiciones en persona.
          </p>
          <div className="actions">
            <HowToGetThere />
            <a className="btn btn-line" href={whatsappLink("Hola Mandato! Quiero alquilar un traje. Quería consultar antes de ir al local")} target="_blank" rel="noopener">
              <ChatIcon /> Consultar por WhatsApp
            </a>
          </div>
        </div>
        <div className="split-media">
          <img src={asset("/productos/ambo-negro-noche.webp")} alt="Hombre de traje negro y corbata en una fiesta de noche" style={{ objectPosition: "50% 10%" }} />
        </div>
      </section>

      <section className="section on-ivory">
        <div className="wrap" style={{ display: "flex", flexDirection: "column", gap: 40 }}>
          <h2 className="display h2">Cómo funciona</h2>
          <div className="pillars">
            <div className="pillar"><span className="num">1.</span><h3>Vení al local</h3><p>Acercate a {STORE.address} dentro del horario, sin turno. Te recomendamos venir 2 o 3 semanas antes del evento.</p></div>
            <div className="pillar"><span className="num">2.</span><h3>Probá y elegí</h3><p>Te asesoramos en el local, te probás los trajes y elegís el ideal para tu evento.</p></div>
            <div className="pillar"><span className="num">3.</span><h3>Retirá y devolvé</h3><p>Lo retirás antes del evento y lo devolvés después. Las condiciones te las explicamos en el local.</p></div>
          </div>
          <div className="rent-visit-wide">
            <RentalVisit />
          </div>
        </div>
      </section>

      {rentals.length > 0 && (
        <section className="section">
          <div className="wrap">
            <div className="section-head">
              <div>
                <p className="eyebrow">Disponibles para alquilar</p>
                <h2 className="display h2">Ambos y smokings en alquiler</h2>
              </div>
            </div>
            <div className="grid">
              {rentals.map((p) => <ProductCard key={p.slug} product={p} />)}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
