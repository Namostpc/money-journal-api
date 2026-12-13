import { config } from '../config'
import { DataSource } from 'typeorm'
import path from "node:path";

export const AppDataSource = new DataSource({
    type: "postgres",
    url: config.databaseUrl,
    synchronize: false,
    migrationsRun: true,
    logging:["error", "warn"],
    entities: [],
    migrations: [path.join(__dirname, "migrations/*.{ts,js}")],
});

export default AppDataSource;