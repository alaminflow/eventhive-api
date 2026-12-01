import { pool, type Queryable } from "../../db/index.js";
import type { ISignupPayload, ILoginPayload } from "./auth.interface.js";

export interface ISignupDBPayload extends ISignupPayload {
  password: string; // already hashed
}

const findUserByEmail = async (email: string, db: Queryable = pool) => {
  const result = await db.query(
    `SELECT * FROM users WHERE email=$1`,
    [email],
  );
  return result.rows[0];
};

const insertUser = async (payload: ISignupDBPayload, db: Queryable = pool) => {
  const result = await db.query(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, COALESCE($4, 'attendee'))
     RETURNING id, name, email, role, created_at, updated_at`,
    [payload.name, payload.email, payload.password, payload.role ?? null],
  );
  return result.rows[0];
};

export const authRepository = {
  findUserByEmail,
  insertUser,
};

// re-export the payload types so services can use them
export type { ISignupPayload, ILoginPayload };
