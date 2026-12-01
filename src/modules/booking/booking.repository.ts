import { pool, type Queryable } from "../../db/index.js";
import type { IInsertBookingPayload } from "./booking.interface.js";

const insertBooking = async (payload: IInsertBookingPayload, db: Queryable = pool) => {
  const result = await db.query(
    `INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [payload.event_id, payload.attendee_id, payload.tickets_booked, payload.total_price],
  );
  return result.rows[0];
};

// flat columns on purpose: json_build_object would format the date as
// 2026-12-10T10:00:00+00:00 instead of 2026-12-10T10:00:00.000Z,
// the nested event object is built in the service
const findBookingsByAttendee = async (attendeeId: number, db: Queryable = pool) => {
  const result = await db.query(
    `SELECT b.id, b.tickets_booked, b.total_price, b.status, b.created_at,
            e.id AS event_id, e.title AS event_title, e.date AS event_date, e.location AS event_location
     FROM bookings b
     JOIN events e ON e.id = b.event_id
     WHERE b.attendee_id=$1
     ORDER BY b.created_at DESC, b.id DESC`,
    [attendeeId],
  );
  return result.rows;
};

const findBookingByIdForUpdate = async (id: number, db: Queryable = pool) => {
  const result = await db.query(`SELECT * FROM bookings WHERE id=$1 FOR UPDATE`, [id]);
  return result.rows[0];
};

const markBookingCancelled = async (id: number, db: Queryable = pool) => {
  const result = await db.query(
    `UPDATE bookings SET status='cancelled', updated_at=NOW() WHERE id=$1 RETURNING *`,
    [id],
  );
  return result.rows[0];
};

export const bookingRepository = {
  insertBooking,
  findBookingsByAttendee,
  findBookingByIdForUpdate,
  markBookingCancelled,
};
