import { z } from "zod";
import { idParamSchema } from "../event/event.validation.js";

const createBookingSchema = z.object({
  event_id: z
    .number({ message: "Event id is required" })
    .int("Event id must be an integer")
    .min(1, "Event id must be a positive integer")
    .max(2147483647, "Event id is too large"),
  tickets_booked: z
    .number({ message: "Tickets booked is required" })
    .int("Tickets booked must be an integer")
    .min(1, "Must be at least 1")
    .max(1000000, "Tickets booked is too large"),
});

export { createBookingSchema, idParamSchema };
