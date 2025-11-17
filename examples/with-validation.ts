/**
 * Exemplo 2: Com Validação usando Zod
 *
 * Como validar suas configurações para garantir tipos corretos
 */

import { ConfigGuard } from "../src/index.js";
import { z } from "zod";

// 1. Defina um schema Zod para suas configurações
const configSchema = z.object({
  port: z.number().min(1000).max(65535),
  env: z.enum(["development", "staging", "production"]),
  db: z.object({
    host: z.string().min(1),
    port: z.number(),
    database: z.string(),
    user: z.string(),
    password: z.string().min(8),
  }),
  features: z.object({
    analytics: z.boolean(),
    debugMode: z.boolean(),
  }),
});

// 2. Valores padrão
const defaults = {
  port: 3000,
  env: "development" as const,
  db: {
    host: "localhost",
    port: 5432,
    database: "myapp",
    user: "postgres",
    password: "secretpassword123",
  },
  features: {
    analytics: false,
    debugMode: true,
  },
};

// 3. Crie o ConfigGuard com schema de validação
try {
  const guard = new ConfigGuard(
    defaults,
    { envPrefix: "APP_" },
    { schema: configSchema, trackUsage: true }
  );

  const config = guard.cfg;
  console.log("✅ Configurações válidas!");
  console.log(`   Rodando em ${config.env} na porta ${config.port}`);
} catch (error) {
  console.error("❌ Erro de validação:", error);
  process.exit(1);
}
