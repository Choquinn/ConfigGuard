import { ConfigGuard } from "../src/index.js";

const defaults = {
  port: 3000,
  db: { host: "localhost", port: 5432, user: "app" },
  featureX: { enabled: false },
};

const guard = new ConfigGuard(
  defaults,
  { envPrefix: "APP_" },
  { trackUsage: true }
);
const cfg = guard.cfg;

console.log("Porta: ", cfg.port);
console.log("Host do DB: ", (cfg.db as any).host);

//Chaves não usadas
console.log("Chaves não usadas: ", guard.reportUnused());
