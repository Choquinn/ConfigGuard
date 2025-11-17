import {
  loadDotenv,
  loadConfigFiles,
  loadEnvVars,
  loadCLIArgs,
} from "./loader.js";
import { mergeConfigs } from "./merger.js";
import { UsageTracker } from "./tracker.js";
import { validateWithJSONSchema, validateWithZod } from "./validator.js";
import type { ConfigObject, GuardOptions, LoaderOptions } from "./types.js";
import process from "process";

export class ConfigGuard {
  private config: ConfigObject;
  private tracker = new UsageTracker();
  private raw: ConfigObject;

  constructor(
    defaults: ConfigObject = {},
    loaderOpts: LoaderOptions = {},
    private opts: GuardOptions = {}
  ) {
    const files = loadConfigFiles(loaderOpts.configDir);
    const dotenvObj = loadDotenv(process.cwd());
    const envObj = loadEnvVars(loaderOpts.envPrefix);
    const cli = loadCLIArgs(loaderOpts.argv || []);
    this.raw = mergeConfigs([defaults, files, dotenvObj, envObj, cli]);
    this.config = this.createProxy(this.raw);
    if (this.opts.schema) {
      this.validate();
    }
  }

  private createProxy(obj: any, path = ""): any {
    const self = this;
    if (obj === null || typeof obj !== "object") return obj;
    return new Proxy(obj, {
      get(target, prop, receiver) {
        if (typeof prop === "string") {
          const p = path ? `${path}.${prop}` : prop;
          self.tracker.markUsed(p);
        }
        const value = Reflect.get(target, prop, receiver);
        if (value && typeof value === "object") {
          return self.createProxy(
            value,
            path ? `${path}.${String(prop)}` : String(prop)
          );
        }
        return value;
      },
    });
  }

  get rawConfig() {
    return this.raw;
  }
  get cfg() {
    return this.config;
  }

  validate() {
    if (this.opts.schema?._def) {
      // Geralmente Zod
      return validateWithZod(this.opts.schema, this.raw);
    } else {
      return validateWithJSONSchema(this.opts.schema, this.raw);
    }
  }

  reportUnused() {
    return this.tracker.reportUnused(this.raw);
  }
}

export * from "./types.js";
