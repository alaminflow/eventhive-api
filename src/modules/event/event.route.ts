import { Router } from "express";
import auth from "../../middleware/auth.js";
import validateRequest from "../../middleware/validateRequest.js";
import { USER_ROLE } from "../../types/index.js";
import { eventController } from "./event.controller.js";
import {
  createEventSchema,
  updateEventSchema,
  searchQuerySchema,
  idParamSchema,
} from "./event.validation.js";

const router = Router();

router.post(
  "/",
  auth(USER_ROLE.organizer),
  validateRequest({ body: createEventSchema }),
  eventController.createEvent,
);

router.get(
  "/",
  validateRequest({ query: searchQuerySchema }),
  eventController.getAllEvents,
);

router.get(
  "/:id",
  validateRequest({ params: idParamSchema }),
  eventController.getSingleEvent,
);

router.patch(
  "/:id",
  auth(USER_ROLE.organizer),
  validateRequest({ params: idParamSchema, body: updateEventSchema }),
  eventController.updateEvent,
);

router.delete(
  "/:id",
  auth(USER_ROLE.organizer),
  validateRequest({ params: idParamSchema }),
  eventController.deleteEvent,
);

export const eventRoute = router;
