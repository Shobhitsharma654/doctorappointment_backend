import express from "express";
import { authenticate, requireRole } from "../middleware/auth.js";
import { query, body } from "express-validator";
import validate from "../middleware/validate.js";

import {
  getDoctorAppointments,
  getPatientAppointments,
  getBookedSlots,
  bookAppointment,
  joinConsultation,
  endConsultation,
  updateAppointmentStatus,
  getAppointmentById,
} from "../controllers/appointmentController.js";

const appointmentrouter = express.Router();


appointmentrouter.get(
  "/doctor",
  authenticate,
  requireRole("doctor"),
  [
    query("status").optional().isArray(),
    query("status.*").optional().isString(),
  ],
  validate,
  getDoctorAppointments
);

appointmentrouter.get(
  "/patient",
  authenticate,
  requireRole("patient"),
  [
    query("status").optional().isArray(),
    query("status.*").optional().isString(),
  ],
  validate,
  getPatientAppointments
);


appointmentrouter.get("/booked-slots/:doctorId/:date", getBookedSlots);


appointmentrouter.post(
  "/book",
  authenticate,
  requireRole("patient"),
  [
    body("doctorId").isMongoId(),
    body("slotStartIso").isISO8601(),
    body("slotEndIso").isISO8601(),
    body("consultationType").isIn(["Video Consultation", "Voice Call"]),
    body("symptoms").isString().trim(),
    body("consultationFees").isNumeric(),
    body("platformFees").isNumeric(),
    body("totalAmount").isNumeric(),
  ],
  validate,
  bookAppointment
);

appointmentrouter.get("/join/:id", authenticate, joinConsultation);


appointmentrouter.put("/end/:id", authenticate, endConsultation);


appointmentrouter.put(
  "/status/:id",
  authenticate,
  requireRole("doctor"),
  updateAppointmentStatus
);


appointmentrouter.get("/:id", authenticate, getAppointmentById);

export default appointmentrouter;
