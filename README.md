# ConfigGuard

TypeScript configuration management with automatic usage tracking.

## Why?

Ever wondered which config values your app actually uses? ConfigGuard tracks every access and tells you what's being ignored.

## Features

- Load configs from multiple sources (defaults → files → .env → env vars → CLI args)
- Track which config keys are actually accessed
- Validate with Zod or JSON Schema
- Works with YAML and JSON files
- CLI argument parsing with type conversion

## Install

```bash
npm install configguard
```

## Usage

```typescript
import { ConfigGuard } from "configguard";

const guard = new ConfigGuard(
  { port: 3000, db: { host: "localhost" } },
  { envPrefix: "APP_" }
);

const config = guard.cfg;
console.log(config.port); // 3000

// See what wasn't used
console.log(guard.reportUnused()); // ['db.host', 'db.port']
```

## How it works


Configs are loaded in this order (later sources override earlier ones):

1. Defaults (hardcoded in your app)
2. Config files (`config/*.yaml`, `config/*.json`)
3. `.env` file
4. Environment variables (with optional prefix)
5. CLI arguments (`--key=value`)

## Examples

### Basic setup

```typescript
import { ConfigGuard } from "configguard";

const guard = new ConfigGuard(
  { port: 3000, env: "development" },
  { envPrefix: "APP_", argv: process.argv.slice(2) },
  { trackUsage: true }
);

const config = guard.cfg;
app.listen(config.port);
```

### Environment variables

With `envPrefix: "APP_"`:

```bash
APP_PORT=8080              # becomes config.PORT = 8080
APP_DB_HOST=db.prod.com    # becomes config.DB_HOST = "db.prod.com"
APP_DEBUG=true             # becomes config.DEBUG = true
```

### CLI arguments

```bash
node app.js --port=8080 --debug=true --name=myapp
```

Values are automatically converted:
- `"true"` / `"false"` → boolean
- Numeric strings → number
- Everything else → string

### With Zod validation

```typescript
import { z } from "zod";

const schema = z.object({
  port: z.number().min(1000).max(65535),
  env: z.enum(["development", "staging", "production"]),
});

const guard = new ConfigGuard(defaults, { envPrefix: "APP_" }, { schema });
// Throws if validation fails
```

### Config files

Create `config/default.yaml`:

```yaml
server:
  port: 3000
  host: 0.0.0.0

database:
  host: localhost
  port: 5432

features:
  analytics: false
```

Then:

```typescript
const guard = new ConfigGuard({}, { configDir: "./config" });
```

### Finding unused configs

```typescript
process.on("beforeExit", () => {
  const unused = guard.reportUnused();
  if (unused.length > 0) {
    console.warn("Unused configs:", unused);
    // Example output: ['db.password', 'features.legacyMode']
  }
});
```

## API

### ConfigGuard

```typescript
constructor(
  defaults: ConfigObject,
  loaderOpts?: LoaderOptions,
  guardOpts?: GuardOptions
)
```

**Properties:**
- `cfg` - Proxied config object (tracks access)
- `rawConfig` - Raw config object (no tracking)

**Methods:**
- `validate()` - Returns `{ ok: boolean, errors: any[] }`
- `reportUnused()` - Returns array of unused config paths

### LoaderOptions

```typescript
interface LoaderOptions {
  configDir?: string;    // Default: './config'
  envPrefix?: string;    // Prefix for env vars
  argv?: string[];       // Default: process.argv.slice(2)
}
```

### GuardOptions

```typescript
interface GuardOptions {
  schema?: any;          // Zod or JSON Schema
  trackUsage?: boolean;  // Default: false
  devMode?: boolean;     // Ignore validation errors
}
```

## Running examples

Check out the `examples/` folder for complete working demos:

```bash
npx tsx examples/basic-usage.ts
npx tsx examples/with-validation.ts
npx tsx examples/real-world-app.ts
```

## Development

```bash
# Install dependencies
npm install

# Run tests
npm test

# Build
npm run build
```

## Notes

The usage tracking works via Proxy objects, so accessing nested properties will mark the entire path as used. For example, accessing `config.db.host` marks both `db` and `db.host` as used.

Type conversions for CLI args are pretty basic - numbers and booleans work fine, but complex types need validation schemas.

## License

ISC
