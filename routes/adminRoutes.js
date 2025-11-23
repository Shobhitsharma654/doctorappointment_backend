import express from "express";
import { body } from "express-validator";
import validate from "../middleware/validate.js";
import { authenticate, requireRole } from "../middleware/auth.js";

import {
  adminLogin,
  adminDashboard,
  getAllDoctors,
  updateDoctorStatus,
  getAllPatients,
  getAllAppointments,
} from "../controllers/adminController.js";

const adminrouter = express.Router();

adminrouter.post(
  "/login",
  [body("email").isEmail(), body("password").isString()],
  validate,
  adminLogin
);

adminrouter.get(
  "/dashboard",
  authenticate,
  requireRole("admin"),
  adminDashboard
);

adminrouter.get(
  "/doctors",
  authenticate,
  requireRole("admin"),
  getAllDoctors
);

adminrouter.put(
  "/doctors/:doctorId/status",
  authenticate,
  requireRole("admin"),
  updateDoctorStatus
);

adminrouter.get(
  "/patients",
  authenticate,
  requireRole("admin"),
  getAllPatients
);

adminrouter.get(
  "/appointments",
  authenticate,
  requireRole("admin"),
  getAllAppointments
);

export default adminrouter;
