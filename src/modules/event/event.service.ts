import AppError from "../../utils/AppError.js";
import { eventRepository } from "./event.repository.js";
import type { ICreateEventPayload } from "./event.interface.js";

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

export const eventService = {
  createEventIntoDB,
  getAllEventsFromDB,
  getSingleEventFromDB,
};
