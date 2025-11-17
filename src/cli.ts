import { Command } from "commander";
import { ConfigGuard } from "./index.js";

const program = new Command();

program
  .name("config-guard")
  .description(
    "Ferramente para inspecionar configs e detectar valores não utilizados"
  )
  .option("--report", "Relatório de valores de configuração não utilizados")
  .option("--print", "Imprimir a configuração carregada")
  .parse(process.argv);

const opts = program.opts();
const guard = new ConfigGuard(
  {},
  { argv: process.argv.slice(2) },
  { trackUsage: true }
);

if (opts.print) {
  console.log(JSON.stringify(guard.rawConfig, null, 2));
}

if (opts.report) {
  const unused = guard.reportUnused();
  console.log("Chaves de configuração não utilizadas: ", unused);
}
