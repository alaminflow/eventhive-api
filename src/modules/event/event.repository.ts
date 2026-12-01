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

const findAllEvents = async (search: string | undefined, db: Queryable = pool) => {
  if (!search) {
    const result = await db.query(
      `SELECT * FROM events ORDER BY created_at DESC, id DESC`,
    );
    return result.rows;
  }

  // escape LIKE special characters so user input is treated literally
  const escaped = search.replace(/[\\%_]/g, "\\$&");
  const pattern = `%${escaped}%`;
  const result = await db.query(
    `SELECT * FROM events
     WHERE title ILIKE $1 OR description ILIKE $1
     ORDER BY created_at DESC, id DESC`,
    [pattern],
  );
  return result.rows;
};

const findEventById = async (id: number, db: Queryable = pool) => {
  const result = await db.query(`SELECT * FROM events WHERE id=$1`, [id]);
  return result.rows[0];
};

const findEventByIdWithOrganizer = async (id: number, db: Queryable = pool) => {
  const result = await db.query(
    `SELECT e.*, json_build_object('id', u.id, 'name', u.name, 'email', u.email) AS organizer
     FROM events e
     JOIN users u ON u.id = e.organizer_id
     WHERE e.id=$1`,
    [id],
  );
  return result.rows[0];
};

export const eventRepository = {
  insertEvent,
  findAllEvents,
  findEventById,
  findEventByIdWithOrganizer,
};
