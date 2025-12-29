import { drizzle } from "drizzle-orm/node-postgres";
import { drizzle as drizzleNeon } from "drizzle-orm/neon-serverless";
import { Pool } from "pg";
import { neon } from "@neondatabase/serverless";
import { ENV } from "./env.js";
import * as schema from "../db/schema.js";

let db;

if (process.env.NODE_ENV === "production") {
    const sql = neon(ENV.DATABASE_URL);
    db = drizzleNeon(sql, { schema });
} else {
    const pool = new Pool({
        connectionString: ENV.DATABASE_URL,
        ssl: { rejectUnauthorized: false },
    });
    db = drizzle(pool, { schema });
};

export { db };