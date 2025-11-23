import express from "express";
import { query, body } from "express-validator";
import validate from "../middleware/validate.js";
import { authenticate, requireRole } from "../middleware/auth.js";

import {
  listDoctors,
  getDoctorProfile,
  updateDoctorProfile,
  getDoctorDashboard,
  getDoctorById,
} from "../controllers/doctorController.js";

const doctorrouter = express.Router();


doctorrouter.get(
  "/list",
  [
    query("search").optional().isString(),
    query("specialization").optional().isString(),
    query("city").optional().isString(),
    query("category").optional().isString(),
    query("minFees").optional().isInt({ min: 0 }),
    query("maxFees").optional().isInt({ min: 0 }),
    query("sortBy").optional().isIn(["fees", "experience", "name", "createdAt"]),
    query("sortOrder").optional().isIn(["asc", "desc"]),
    query("page").optional().isInt({ min: 1 }),
    query("limit").optional().isInt({ min: 1, max: 100 }),
  ],
  validate,
  listDoctors
);


doctorrouter.get("/me", authenticate, requireRole("doctor"), getDoctorProfile);

doctorrouter.put(
  "/onboarding/update",
  authenticate,
  requireRole("doctor"),
  [
    body("name").optional().notEmpty(),
    body("specialization").optional().notEmpty(),
    body("qualification").optional().notEmpty(),
    body("category").optional().notEmpty(),
    body("experience").optional().isInt({ min: 0 }),
    body("about").optional().isString(),
    body("fees").optional().isInt({ min: 0 }),
    body("hospitalInfo").optional().isObject(),
    body("availabilityRange.startDate").optional().isISO8601(),
    body("availabilityRange.endDate").optional().isISO8601(),
    body("availabilityRange.excludedWeekdays").optional().isArray(),
    body("dailyTimeRanges").isArray({ min: 1 }),
    body("dailyTimeRanges.*.start").isString(),
    body("dailyTimeRanges.*.end").isString(),
    body("slotDurationMinutes").optional().isInt({ min: 5, max: 180 }),
  ],
  validate,
  updateDoctorProfile
);


doctorrouter.get("/dashboard", authenticate, requireRole("doctor"), getDoctorDashboard);

/* ------------------------ GET DOCTOR BY ID ------------------------ */
doctorrouter.get("/:doctorId", validate, getDoctorById);

export default doctorrouter;
