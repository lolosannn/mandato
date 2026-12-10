"use client";

import { useState } from "react";
import { STORE } from "@/lib/config";
import { CalendarIcon, ClockIcon, PinIcon } from "./Icons";

// Alquiler: no se reserva nada online. El botón muestra una confirmación con los datos
// del local para que la persona se acerque a probarse el traje.
export function RentalVisit({ product, label = "Reservar mi prueba", className = "btn btn-gold" }: { product?: string; label?: string; className?: string }) {
  const [done, setDone] = useState(false);

  if (!done) {
    return (
      <button type="button" className={className} onClick={() => setDone(true)}>
        <CalendarIcon /> {label}
      </button>
    );
  }

  return (
    <div className="visit-confirm" role="status" aria-live="polite">
      <span className="visit-confirm-check" aria-hidden="true">✓</span>
      <div className="visit-confirm-body">
        <strong>¡Listo! Te esperamos en el local</strong>
        <p>
          {product ? `Acercate a probarte el ${product.replace(/^Alquiler de /, "").toLowerCase()}` : "Acercate a elegir y probarte tu traje"}{" "}
          cuando quieras, dentro de nuestro horario. Un asesor te atiende y te cuenta todas las condiciones del alquiler.
        </p>
        <ul>
          <li><PinIcon size={16} /> {STORE.addressFull}</li>
          <li><ClockIcon size={16} /> {STORE.hours}</li>
        </ul>
        <small>Te recomendamos venir 2 o 3 semanas antes del evento.</small>
        <a href={STORE.mapsUrl} target="_blank" rel="noopener">Cómo llegar →</a>
      </div>
    </div>
  );
}
