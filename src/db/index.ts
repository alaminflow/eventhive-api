import { Pool, type PoolClient } from "pg";
import config from "../config/index.js";

export const pool = new Pool({
  connectionString: config.connection_string,
  max: 5, // small pool, serverless friendly
  idleTimeoutMillis: 10000,
  connectionTimeoutMillis: 10000,
});

// Neon can close idle connections, do not crash the app because of that
pool.on("error", (error) => {
  console.error("Unexpected pg pool error", error.message);
});

// anything that can run pool.query(...) (the pool itself or a transaction client)
export type Queryable = Pool | PoolClient;

// Runs work() inside one transaction. Services use this, repositories do the SQL.
export const withTransaction = async <T>(
  work: (client: PoolClient) => Promise<T>,
): Promise<T> => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await work(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    try {
      await client.query("ROLLBACK");
    } catch {
      // ignore rollback failure, original error matters more
    }
    throw error;
  } finally {
    client.release();
  }
};
