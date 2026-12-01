import fs from "fs";
import path from "path";
import { pool } from "./index.js";

const run = async () => {
  try {
    const sql = fs.readFileSync(path.join(process.cwd(), "schema.sql"), "utf-8");
    await pool.query(sql);
    console.log("Database tables are ready!!");
  } catch (error) {
    console.log(error);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
};

run();
