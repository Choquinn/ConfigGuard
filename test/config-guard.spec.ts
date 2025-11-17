import { ConfigGuard } from "../src/index.js";

describe("ConfigGuard", () => {
  beforeEach(() => {
    // Limpa variáveis de ambiente antes de cada teste
    delete process.env.TESTING_PORT;
    delete process.env.APP_PORT;
    delete process.env.APP_DB_HOST;
  });

  test("carrega valores padrão (defaults)", () => {
    const guard = new ConfigGuard(
      { port: 3000, db: { host: "localhost" } },
      {},
      { trackUsage: true }
    );
    expect(guard.rawConfig.port).toBe(3000);
    expect(guard.rawConfig.db).toEqual({ host: "localhost" });
  });

  test("merge prioritiza env > defaults", () => {
    process.env.TESTING_PORT = "4000";
    const guard = new ConfigGuard(
      { PORT: "3000" },
      { envPrefix: "TESTING_" },
      { trackUsage: true }
    );
    expect(guard.rawConfig.PORT).toBe("4000");
  });

  test("merge prioritiza CLI > env > defaults", () => {
    process.env.APP_PORT = "4000";
    const guard = new ConfigGuard(
      { port: 3000 },
      { envPrefix: "APP_", argv: ["--port=5000"] },
      { trackUsage: true }
    );
    expect(guard.rawConfig.port).toBe(5000);
  });

  test("rastreia chaves acessadas via proxy", () => {
    const guard = new ConfigGuard(
      { port: 3000, db: { host: "localhost" }, unused: "value" },
      {},
      { trackUsage: true }
    );

    // Acessa apenas port e db.host
    const cfg = guard.cfg;
    const port = cfg.port;
    const dbHost = (cfg.db as any).host;

    const unused = guard.reportUnused();
    expect(unused).toContain("unused");
    expect(unused).not.toContain("port");
  });

  test("acessa configuração via getter cfg", () => {
    const guard = new ConfigGuard({ port: 3000 }, {}, {});
    expect(guard.cfg.port).toBe(3000);
  });

  test("acessa configuração raw via rawConfig", () => {
    const guard = new ConfigGuard({ port: 3000 }, {}, {});
    expect(guard.rawConfig.port).toBe(3000);
  });

  test("converte valores CLI corretamente", () => {
    const guard = new ConfigGuard(
      {},
      { argv: ["--debug=true", "--port=8080", "--name=test"] },
      {}
    );
    expect(guard.rawConfig.debug).toBe(true);
    expect(guard.rawConfig.port).toBe(8080);
    expect(guard.rawConfig.name).toBe("test");
  });

  test("suporta objetos aninhados no proxy", () => {
    const guard = new ConfigGuard(
      {
        database: {
          primary: { host: "db1.example.com", port: 5432 },
          replica: { host: "db2.example.com", port: 5432 },
        },
      },
      {},
      { trackUsage: true }
    );

    const cfg = guard.cfg;
    const primaryHost = (cfg.database as any).primary.host;
    expect(primaryHost).toBe("db1.example.com");

    const unused = guard.reportUnused();
    expect(unused).toContain("database.replica.host");
    expect(unused).toContain("database.replica.port");
  });
});
