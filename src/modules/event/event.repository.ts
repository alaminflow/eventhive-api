import { pool, type Queryable } from "../../db/index.js";
import type { ICreateEventPayload, IUpdateEventPayload } from "./event.interface.js";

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

const findEventByIdForUpdate = async (id: number, db: Queryable = pool) => {
  const result = await db.query(`SELECT * FROM events WHERE id=$1 FOR UPDATE`, [id]);
  return result.rows[0];
};

const countConfirmedTickets = async (eventId: number, db: Queryable = pool) => {
  const result = await db.query(
    `SELECT COALESCE(SUM(tickets_booked), 0)::int AS sold
     FROM bookings
     WHERE event_id=$1 AND status='confirmed'`,
    [eventId],
  );
  return result.rows[0].sold as number;
};

// safe dynamic update: column names come ONLY from this hard-coded whitelist,
// values are always $n params
const UPDATABLE_FIELDS = [
  "title",
  "description",
  "category",
  "date",
  "location",
  "total_seats",
  "price",
] as const;

const updateEvent = async (
  id: number,
  fields: IUpdateEventPayload,
  availableSeats: number | undefined,
  db: Queryable = pool,
) => {
  const setParts: string[] = [];
  const values: unknown[] = [];

  for (const key of UPDATABLE_FIELDS) {
    if (fields[key] !== undefined) {
      values.push(fields[key]);
      setParts.push(`${key} = $${values.length}`);
    }
  }
  if (availableSeats !== undefined) {
    values.push(availableSeats);
    setParts.push(`available_seats = $${values.length}`);
  }
  setParts.push("updated_at = NOW()");

  values.push(id);
  const result = await db.query(
    `UPDATE events SET ${setParts.join(", ")} WHERE id = $${values.length} RETURNING *`,
    values,
  );
  return result.rows[0];
};

const hasConfirmedBookings = async (eventId: number, db: Queryable = pool) => {
  const result = await db.query(
    `SELECT 1 FROM bookings WHERE event_id=$1 AND status='confirmed' LIMIT 1`,
    [eventId],
  );
  return (result.rowCount ?? 0) > 0;
};

const adjustSeats = async (eventId: number, delta: number, db: Queryable = pool) => {
  const result = await db.query(
    `UPDATE events SET available_seats = available_seats + $1, updated_at = NOW()
     WHERE id=$2
     RETURNING *`,
    [delta, eventId],
  );
  return result.rows[0];
};

const deleteEvent = async (id: number, db: Queryable = pool) => {
  const result = await db.query(`DELETE FROM events WHERE id=$1`, [id]);
  return (result.rowCount ?? 0) > 0;
};

export const eventRepository = {
  insertEvent,
  findAllEvents,
  findEventById,
  findEventByIdWithOrganizer,
  findEventByIdForUpdate,
  countConfirmedTickets,
  hasConfirmedBookings,
  updateEvent,
  adjustSeats,
  deleteEvent,
};
