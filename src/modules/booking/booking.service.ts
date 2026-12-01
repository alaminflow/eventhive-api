import AppError from "../../utils/AppError.js";
import { withTransaction } from "../../db/index.js";
import { eventRepository } from "../event/event.repository.js";
import { bookingRepository } from "./booking.repository.js";
import type { ICreateBookingPayload } from "./booking.interface.js";
import type { IUserForEvent } from "../event/event.interface.js";

const createBookingIntoDB = async (payload: ICreateBookingPayload, user: IUserForEvent) => {
  return withTransaction(async (client) => {
    const event = await eventRepository.findEventByIdForUpdate(payload.event_id, client);
    if (!event) {
      throw new AppError(404, "Event not found");
    }

    if (event.organizer_id === user.id) {
      throw new AppError(403, "Organizers cannot book tickets for their own events");
    }

    if (new Date(event.date).getTime() <= Date.now()) {
      throw new AppError(400, "Cannot book tickets for an event that has already passed");
    }

    if (event.available_seats < payload.tickets_booked) {
      throw new AppError(400, "Insufficient available seats for this event");
    }

    const priceInCents = Math.round(Number(event.price) * 100);
    const total_price = ((priceInCents * payload.tickets_booked) / 100).toFixed(2);

    await eventRepository.adjustSeats(payload.event_id, -payload.tickets_booked, client);
    const booking = await bookingRepository.insertBooking(
      {
        event_id: payload.event_id,
        attendee_id: user.id,
        tickets_booked: payload.tickets_booked,
        total_price,
      },
      client,
    );
    return booking;
  });
};

const getMyBookingsFromDB = async (attendeeId: number) => {
  const rows = await bookingRepository.findBookingsByAttendee(attendeeId);

  return rows.map((row) => ({
    id: row.id,
    event: {
      id: row.event_id,
      title: row.event_title,
      date: row.event_date,
      location: row.event_location,
    },
    tickets_booked: row.tickets_booked,
    total_price: row.total_price,
    status: row.status,
    created_at: row.created_at,
  }));
};

const cancelBookingIntoDB = async (id: number, user: IUserForEvent) => {
  return withTransaction(async (client) => {
    const booking = await bookingRepository.findBookingByIdForUpdate(id, client);
    if (!booking) {
      throw new AppError(404, "Booking not found");
    }

    if (booking.attendee_id !== user.id) {
      throw new AppError(403, "You can only cancel your own bookings");
    }

    if (booking.status === "cancelled") {
      throw new AppError(409, "Booking is already cancelled");
    }

    const event = await eventRepository.findEventByIdForUpdate(booking.event_id, client);
    if (new Date(event.date).getTime() <= Date.now()) {
      throw new AppError(400, "Cannot cancel a booking after the event has started");
    }

    const cancelled = await bookingRepository.markBookingCancelled(id, client);
    await eventRepository.adjustSeats(booking.event_id, booking.tickets_booked, client);
    return cancelled;
  });
};

export const bookingService = {
  createBookingIntoDB,
  getMyBookingsFromDB,
  cancelBookingIntoDB,
};
