import type { ConfigObject } from "./types.js";

export class UsageTracker {
  private used = new Set<string>();
  private seenRootKeys = new Set<string>();

  markUsed(key: string) {
    this.used.add(key);
    const root = key.split(".")[0];
    if (!root) {
      throw new Error("Root path is required but was not provided.");
    }
    this.seenRootKeys.add(root);
  }

  isUsed(key: string) {
    return this.used.has(key);
  }

  reportUnused(allConfig: ConfigObject) {
    const flat = flattenKeys(allConfig);
    const unused = flat.filter((k) => !this.used.has(k));
    return unused;
  }
}

export function flattenKeys(obj: any, prefix = ""): string[] {
  if (obj === null || typeof obj !== "object") return [prefix].filter(Boolean);
  const res: string[] = [];
  for (const k of Object.keys(obj)) {
    const p = prefix ? `${prefix}.${k}` : k;
    if (obj[k] && typeof obj[k] === "object" && !Array.isArray(obj[k])) {
      res.push(...flattenKeys(obj[k], p));
    } else {
      res.push(p);
    }
  }
  return res;
}
