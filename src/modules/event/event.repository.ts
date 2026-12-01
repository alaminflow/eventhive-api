import { pool, type Queryable } from "../../db/index.js";
import type {
  ICreateEventPayload,
  IUpdateEventPayload,
} from "./event.interface.js";

const insertEvent = async (
  payload: ICreateEventPayload,
  organizerId: number,
  db: Queryable = pool,
) => {
  const result = await db.query(
    `INSERT INTO events
      (title, description, category, date, location, total_seats, available_seats, price, organizer_id)
     VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
     RETURNING *`,
    [
      payload.title,
      payload.description,
      payload.category,
      payload.date,
      payload.location,
      payload.total_seats,
      payload.price,
      organizerId,
    ],
  );
  return result.rows[0];
};

const findEventById = async (id: number, db: Queryable = pool) => {
  const result = await db.query(`SELECT * FROM events WHERE id=$1`, [id]);
  return result.rows[0];
};

export const eventRepository = {
  insertEvent,
  findEventById,
};
