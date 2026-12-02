import app from "./app.js";
import config from "./config/index.js";
import { pool } from "./db/index.js";

const main = async () => {
  try {
    await pool.query("SELECT 1");
    console.log("Database connected!!");
  } catch (error) {
    console.log("Database connection failed", error);
  }

  app.listen(config.port, () => {
    console.log(`The Express server is running on the port ${config.port}`);
  });
};

if (!process.env.VERCEL) {
  main();
}

export default app;
