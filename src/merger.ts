import deepmerge from "deepmerge";
import type { ConfigObject } from "./types.js";

// Order: defaults <- files <- dotenv <- envVars <- cli
export function mergeConfigs(configs: ConfigObject[]) {
  return configs.reduce((acc, cur) => deepmerge(acc as any, cur as any), {});
}
