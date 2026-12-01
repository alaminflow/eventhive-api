import AppError from "../../utils/AppError.js";
import { withTransaction } from "../../db/index.js";
import { eventRepository } from "./event.repository.js";
import type {
  ICreateEventPayload,
  IUpdateEventPayload,
  IUserForEvent,
} from "./event.interface.js";

const createEventIntoDB = async (payload: ICreateEventPayload, organizerId: number) => {
  // 1-> Insert the event with available_seats = total_seats
  const event = await eventRepository.insertEvent(payload, organizerId);
  return event;
};

const getAllEventsFromDB = async (search?: string) => {
  // 1-> Empty/whitespace search means no search
  const term = search?.trim() ? search.trim() : undefined;
  return eventRepository.findAllEvents(term);
};

const getSingleEventFromDB = async (id: number) => {
  // 1-> Check if the event exists
  const event = await eventRepository.findEventByIdWithOrganizer(id);
  if (!event) {
    throw new AppError(404, "Event not found");
  }
  return event;
};

const updateEventIntoDB = async (
  id: number,
  payload: IUpdateEventPayload,
  user: IUserForEvent,
) => {
  return withTransaction(async (client) => {
    // 1-> Lock and check if the event exists
    const event = await eventRepository.findEventByIdForUpdate(id, client);
    if (!event) {
      throw new AppError(404, "Event not found");
    }

    // 2-> Check if the user owns the event
    if (event.organizer_id !== user.id) {
      throw new AppError(403, "You can only update your own events");
    }

    // 3-> If total_seats changes, recompute available_seats from tickets already sold
    let availableSeats: number | undefined;
    if (payload.total_seats !== undefined) {
      const sold = await eventRepository.countConfirmedTickets(id, client);
      availableSeats = payload.total_seats - sold;
      if (availableSeats < 0) {
        throw new AppError(
          400,
          "total_seats cannot be lower than the tickets already sold",
        );
      }
    }

    // 4-> Update the event
    return eventRepository.updateEvent(id, payload, availableSeats, client);
  });
};

const deleteEventFromDB = async (id: number, user: IUserForEvent) => {
  return withTransaction(async (client) => {
    // 1-> Lock and check if the event exists
    const event = await eventRepository.findEventByIdForUpdate(id, client);
    if (!event) {
      throw new AppError(404, "Event not found");
    }

    // 2-> Check if the user owns the event
    if (event.organizer_id !== user.id) {
      throw new AppError(403, "You can only delete your own events");
    }

    // 3-> Check the event has no confirmed bookings
    const hasBookings = await eventRepository.hasConfirmedBookings(id, client);
    if (hasBookings) {
      throw new AppError(400, "Event has confirmed bookings and cannot be deleted");
    }

    // 4-> Delete the event (cancelled bookings go away via ON DELETE CASCADE)
    await eventRepository.deleteEvent(id, client);
  });
};

export const eventService = {
  createEventIntoDB,
  getAllEventsFromDB,
  getSingleEventFromDB,
  updateEventIntoDB,
  deleteEventFromDB,
};
