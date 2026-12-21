import { defineCloudflareConfig } from "@opennextjs/cloudflare";

const config = defineCloudflareConfig();
// `npm run build` arma el paquete de Cloudflare (ver package.json), así que el armado
// de Next.js se llama directo para no entrar en un bucle.
config.buildCommand = "npx next build";

export default config;
