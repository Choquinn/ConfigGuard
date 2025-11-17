/**
 * Exemplo 1: Uso Básico
 *
 * Como usar ConfigGuard em um projeto simples
 */

import { ConfigGuard } from "../src/index.js";

// 1. Defina suas configurações padrão
const defaults = {
  port: 3000,
  env: "development",
  db: {
    host: "localhost",
    port: 5432,
    database: "myapp",
    user: "postgres",
    password: "secret",
  },
  features: {
    analytics: false,
    debugMode: true,
  },
};

// 2. Crie uma instância do ConfigGuard
// Ele vai carregar configs de: defaults → arquivos .yaml/.json → .env → variáveis de ambiente → CLI args
const guard = new ConfigGuard(defaults, {
  envPrefix: "APP_", // Carrega variáveis como APP_PORT, APP_DB_HOST, etc.
  argv: process.argv.slice(2), // Suporta --port=8080, --env=production
});

// 3. Use a configuração
const config = guard.cfg;

console.log("🚀 Iniciando aplicação...");
console.log(`   Porta: ${config.port}`);
console.log(`   Ambiente: ${config.env}`);
console.log(`   Banco: ${(config.db as any).host}:${(config.db as any).port}`);

// 4. Acesse valores aninhados normalmente
if ((config.features as any).debugMode) {
  console.log("🐛 Modo debug ativado");
}

// 5. No final da aplicação, veja quais configs não foram usadas
process.on("beforeExit", () => {
  const unused = guard.reportUnused();
  if (unused.length > 0) {
    console.warn("⚠️  Configurações não utilizadas:", unused);
  }
});
