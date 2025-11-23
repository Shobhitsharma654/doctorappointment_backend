import express from "express";
import { authenticate, requireRole } from "../middleware/auth.js";
import { body } from "express-validator";
import validate from "../middleware/validate.js";

import {
  getPatientProfile,
  updatePatientProfile,
} from "../controllers/PatientController.js";

const patientrouter = express.Router();


const updateProfileValidation = [
  body("name").optional().isString().notEmpty(),
  body("phone").optional().isString().notEmpty(),
  body("dob").optional().isISO8601(),
  body("gender").optional().isIn(["male", "female", "other"]),
  body("bloodGroup").optional().isString(),

  body("emergencyContact").optional().isObject(),
  body("emergencyContact.name").optional().isString().notEmpty(),
  body("emergencyContact.phone").optional().isString().notEmpty(),
  body("emergencyContact.relationship")
    .optional()
    .isString()
    .notEmpty(),

  body("medicalHistory").optional().isObject(),
  body("medicalHistory.allergies").optional().isString(),
  body("medicalHistory.currentMedications").optional().isString(),
  body("medicalHistory.chronicConditions").optional().isString(),
];



patientrouter.get("/me", authenticate, requireRole("patient"), getPatientProfile);

patientrouter.put(
  "/onboarding/update",
  authenticate,
  requireRole("patient"),
  updateProfileValidation,
  validate,
  updatePatientProfile
);

export default patientrouter;
