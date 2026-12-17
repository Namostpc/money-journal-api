import path from "node:path";
import { config } from '../config'
import { DataSource } from 'typeorm'
import { Users, Session, Accounts, Categories, Transactions } from '../entities'

export const AppDataSource = new DataSource({
    type: "postgres",
    url: config.databaseUrl,
    synchronize: false,
    migrationsRun: true,
    logging:["error", "warn"],
    entities: [Users, Session, Accounts, Categories, Transactions],
    migrations: [path.join(__dirname, "migrations/*.{ts,js}")],
});