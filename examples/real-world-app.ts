/**
 * Exemplo 3: Aplicação Real (API Express)
 *
 * Como usar ConfigGuard em uma aplicação Express.js
 */

import { ConfigGuard } from "../src/index.js";

// Configuração para uma API REST
const defaults = {
  server: {
    port: 3000,
    host: "0.0.0.0",
    cors: {
      enabled: true,
      origins: ["http://localhost:3000"],
    },
  },
  database: {
    url: "postgresql://localhost:5432/mydb",
    pool: {
      min: 2,
      max: 10,
    },
    ssl: false,
  },
  redis: {
    host: "localhost",
    port: 6379,
    db: 0,
  },
  auth: {
    jwtSecret: "change-me-in-production",
    tokenExpiry: "24h",
  },
  logging: {
    level: "info",
    format: "json",
  },
  features: {
    rateLimit: true,
    compression: true,
    swagger: true,
  },
};

// Crie uma instância global de configuração
export const guard = new ConfigGuard(
  defaults,
  {
    configDir: "./config", // Carrega de config/default.yaml, config/production.yaml
    envPrefix: "API_",
    argv: process.argv.slice(2),
  },
  { trackUsage: true }
);

export const config = guard.cfg;

// Helper para configuração tipada
export function getConfig() {
  return config;
}

// Em outro arquivo (server.ts):
/*
import express from 'express';
import { config, guard } from './config.js';

const app = express();

// Use as configs
app.listen((config.server as any).port, () => {
  console.log(`API rodando em ${(config.server as any).host}:${(config.server as any).port}`);
});

// No shutdown, veja configs não usadas
process.on('SIGTERM', () => {
  const unused = guard.reportUnused();
  if (unused.length > 0) {
    console.warn('Configs não utilizadas:', unused);
  }
  process.exit(0);
});
*/

console.log("📦 Configuração carregada!");
console.log(
  `   Servidor: ${(config.server as any).host}:${(config.server as any).port}`
);
console.log(`   Database: ${(config.database as any).url}`);
console.log(
  `   Redis: ${(config.redis as any).host}:${(config.redis as any).port}`
);
