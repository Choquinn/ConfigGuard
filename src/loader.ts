import fs from "fs";
import path from "path";
import * as yaml from "js-yaml";
import dotenv from "dotenv";
import type { LoaderOptions, ConfigObject } from "./types.js";

export function loadDotenv(cwd = process.cwd()): ConfigObject {
  const envPath = path.join(cwd, ".env");
  if (!fs.existsSync(envPath)) return {};
  const parsed = dotenv.parse(fs.readFileSync(envPath));
  return parsed as ConfigObject;
}

export function loadConfigFiles(dir?: string): ConfigObject {
  const configDir = dir || path.join(process.cwd(), "config");
  if (!fs.existsSync(configDir)) return {};
  const files = fs.readdirSync(configDir);
  const out: ConfigObject = {};

  for (const f of files) {
    const full = path.join(configDir, f);
    if (!fs.lstatSync(full).isFile()) continue;
    if (f.endsWith(".json")) {
      const json = JSON.parse(fs.readFileSync(full, "utf-8"));
      Object.assign(out, json);
    } else if (f.endsWith(".yaml") || f.endsWith(".yml")) {
      const doc = yaml.load(fs.readFileSync(full, "utf-8")) as any;
      Object.assign(out, doc);
    }
  }
  return out;
}

export function loadEnvVars(prefix?: string): ConfigObject {
  const env = process.env;
  const out: ConfigObject = {};
  for (const k of Object.keys(env)) {
    if (prefix) {
      if (!k.startsWith(prefix)) continue;
      out[k.slice(prefix.length)] = env[k] as string;
    } else {
      out[k] = env[k] as string;
    }
  }
  return out;
}

export function loadCLIArgs(argv: string[] = []) {
  const out: ConfigObject = {};
  argv.forEach((arg) => {
    const [k, v] = arg.split("=");
    if (!v || !k) return;
    out[k.replace(/^--/, "")] = castValue(v);
  });
  return out;
}

function castValue(v: string) {
  if (v === "true") return true;
  if (v === "false") return false;
  const n = Number(v);
  if (!Number.isNaN(n)) return n;
  return v;
}
