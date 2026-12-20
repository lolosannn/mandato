// Datos legales del vendedor (Ley 24.240 de Defensa del Consumidor y normas de comercio electrónico).
// El CUIT y el QR de Data Fiscal (ARCA) se completan por variables de entorno.
import { STORE } from "./config";

export const LEGAL = {
  holder: "Rodolfo Ezequiel Barquín",
  brand: "MANDATO",
  taxStatus: "Responsable Monotributo",
  cuit: process.env.NEXT_PUBLIC_CUIT || "",
  address: STORE.addressFull,
  // Link del QR de Data Fiscal que da ARCA (opcional; si está, se muestra en el pie).
  dataFiscalUrl: process.env.NEXT_PUBLIC_DATA_FISCAL_URL || "",
  dataFiscalImg: process.env.NEXT_PUBLIC_DATA_FISCAL_IMG || "",
  // Ventanilla Única Federal de reclamos (Res. SCI 274/2019 y modificatorias).
  consumerUrl: "https://www.argentina.gob.ar/produccion/defensadelconsumidor/formulario",
  // Agencia de Acceso a la Información Pública (Ley 25.326 de datos personales).
  aaipUrl: "https://www.argentina.gob.ar/aaip",
  updated: "20 de diciembre de 2026",
};

export const RETURNS = {
  exchangeDays: 30, // cambios de talle o color
  withdrawalDays: 10, // arrepentimiento (art. 34 Ley 24.240)
};
