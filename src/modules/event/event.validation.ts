import { z } from "zod";

const idParamSchema = z.object({
  id: z
    .string()
    .regex(/^\d+$/, "Id must be a positive integer")
    .refine(
      (value) => {
        const num = Number(value);
        return num >= 1 && num <= 2147483647;
      },
      { message: "Id must be a positive integer" },
    ),
});

const priceSchema = z
  .number({ message: "Price is required" })
  .min(0, "Price must be at least 0")
  .max(99999999.99, "Price is too large")
  .refine(
    (value) => Math.abs(value * 100 - Math.round(value * 100)) < 1e-6,
    "Price can have at most 2 decimal places",
  );

const createEventSchema = z.object({
  title: z.string({ message: "Title is required" }).trim().min(1, "Title is required"),
  description: z
    .string({ message: "Description is required" })
    .trim()
    .min(1, "Description is required"),
  category: z
    .string({ message: "Category is required" })
    .trim()
    .min(1, "Category is required"),
  date: z
    .string({ message: "Date is required" })
    .refine((value) => !Number.isNaN(Date.parse(value)), "Invalid date"),
  location: z
    .string({ message: "Location is required" })
    .trim()
    .min(1, "Location is required"),
  total_seats: z
    .number({ message: "Total seats is required" })
    .int("Total seats must be an integer")
    .min(1, "Total seats must be at least 1")
    .max(1000000, "Total seats is too large"),
  price: priceSchema,
});

const updateEventSchema = createEventSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, "At least one field is required");

const searchQuerySchema = z.object({
  search: z.string().trim().max(200).optional(),
});

export { idParamSchema, createEventSchema, updateEventSchema, searchQuerySchema };
