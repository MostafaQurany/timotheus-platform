"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppDataSource = void 0;
require("dotenv/config");
const node_path_1 = require("node:path");
const typeorm_1 = require("typeorm");
const entityGlob = (0, node_path_1.resolve)(__dirname, '../modules/**/*.entity{.ts,.js}').replace(/\\/g, '/');
const migrationGlob = (0, node_path_1.resolve)(__dirname, 'migrations/*{.ts,.js}').replace(/\\/g, '/');
exports.AppDataSource = new typeorm_1.DataSource({
    type: 'postgres',
    host: process.env.DB_HOST ?? 'localhost',
    port: Number(process.env.DB_PORT ?? 5432),
    username: process.env.DB_USERNAME ?? 'postgres',
    password: process.env.DB_PASSWORD ?? 'postgres',
    database: process.env.DB_NAME ?? 'timotheus_db',
    entities: [entityGlob],
    migrations: [migrationGlob],
    migrationsTableName: 'typeorm_migrations',
    synchronize: false,
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
});
//# sourceMappingURL=data-source.js.map