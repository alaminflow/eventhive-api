/// <reference path="./middleware/index.d.ts" />
import express, {
  type Application,
  type Request,
  type Response,
} from "express";
import cors from "cors";
import logger from "./middleware/logger.js";
import globalErrorHandler from "./middleware/globalErrorHandler.js";
import { authRoute } from "./modules/auth/auth.route.js";
import { eventRoute } from "./modules/event/event.route.js";
import { bookingRoute } from "./modules/booking/booking.route.js";

const app: Application = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(logger);

app.use("/api/v1/auth", authRoute);
app.use("/api/v1/events", eventRoute);
app.use("/api/v1/bookings", bookingRoute);

app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "EventHive API is running",
  });
});

// Not found route
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// Global Error Handling Middleware (must be last)
app.use(globalErrorHandler);

export default app;
