import "reflect-metadata";
import { AppDataSource } from "./db/data-source";

async function main() {
    await AppDataSource.initialize();
    console.log("Database initialized successfully");
    await AppDataSource.destroy();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
