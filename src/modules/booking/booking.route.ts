import { Router } from "express";
import auth from "../../middleware/auth.js";
import validateRequest from "../../middleware/validateRequest.js";
import { bookingController } from "./booking.controller.js";
import { createBookingSchema, idParamSchema } from "./booking.validation.js";

const router = Router();

router.post(
  "/",
  auth(),
  validateRequest({ body: createBookingSchema }),
  bookingController.createBooking,
);

router.get("/", auth(), bookingController.getMyBookings);

router.patch(
  "/:id/cancel",
  auth(),
  validateRequest({ params: idParamSchema }),
  bookingController.cancelBooking,
);

export const bookingRoute = router;
