import { STORE, whatsappLink } from "@/lib/config";
import { ChatIcon, ClockIcon, PinIcon } from "./Icons";

const rentalName = (product?: string) => (product ? product.replace(/^Alquiler de /i, "").toLowerCase() : "");

// Alquiler: no se reserva nada online. El traje se prueba y se elige en el local,
// así que se muestran siempre dirección, horarios, mapa y cómo llegar.
export function RentalVisit({ product, map = true }: { product?: string; map?: boolean }) {
  const name = rentalName(product);
  return (
    <div className="rent-visit">
      <div className="rent-visit-body">
        <p className="eyebrow" style={{ margin: 0 }}>Se alquila en el local</p>
        <strong className="rent-visit-title">
          {name ? `Vení a probarte el ${name}` : "Vení a elegir y probarte tu traje"}
        </strong>
        <p className="rent-visit-text">
          No hace falta reservar: acercate cuando quieras dentro del horario. Un asesor te atiende, te probás el traje y te
          contamos todas las condiciones del alquiler.
        </p>
        <ul className="rent-visit-data">
          <li>
            <PinIcon size={18} />
            <span>
              <b>{STORE.address}</b>
              <br />
              Monte Grande, Buenos Aires
            </span>
          </li>
          <li>
            <ClockIcon size={18} />
            <span>
              {STORE.hours.split("·").map((part, i) => (
                <span key={i}>
                  {i > 0 && <br />}
                  {i === 0 ? <b>{part.trim()}</b> : part.trim()}
                </span>
              ))}
            </span>
          </li>
        </ul>
        <div className="rent-visit-actions">
          <a className="btn btn-gold" href={STORE.mapsUrl} target="_blank" rel="noopener">
            <PinIcon size={18} /> Cómo llegar
          </a>
          <a
            className="btn btn-line"
            href={whatsappLink(
              name ? `Hola Mandato! Quiero alquilar el ${name}. Quería consultar antes de ir al local` : "Hola Mandato! Quiero alquilar un traje. Quería consultar antes de ir al local",
            )}
            target="_blank"
            rel="noopener"
          >
            <ChatIcon /> Consultar por WhatsApp
          </a>
        </div>
        <small className="rent-visit-note">Te recomendamos venir 2 o 3 semanas antes del evento.</small>
      </div>
      {map && (
        <div className="rent-visit-map">
          <iframe title={`Mapa: ${STORE.addressFull}`} src={STORE.mapsEmbed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
        </div>
      )}
    </div>
  );
}

// Botón corto para la portada: abre Google Maps.
export function HowToGetThere({ className = "btn btn-gold" }: { className?: string }) {
  return (
    <a className={className} href={STORE.mapsUrl} target="_blank" rel="noopener">
      <PinIcon size={18} /> Cómo llegar al local
    </a>
  );
}
