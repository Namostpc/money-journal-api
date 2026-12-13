import "reflect-metadata";
import { AppDataSource } from "./db/data-source";
import { config } from "./config";
import { buildApp } from "./app";

async function main() {
  await AppDataSource.initialize();
  const app = buildApp(AppDataSource);
  await app.listen({ port: config.port, host: config.host });

  const shutdown = async (signal: string) => {
    app.log.info(`${signal} received, shutting down`);
    try {
      await app.close();
      await AppDataSource.destroy();
      process.exit(0);
    } catch (err) {
      app.log.error(err);
      process.exit(1);
    }
  };
  process.once("SIGINT", () => void shutdown("SIGINT"));
  process.once("SIGTERM", () => void shutdown("SIGTERM"));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
