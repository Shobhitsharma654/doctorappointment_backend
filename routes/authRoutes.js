import express from "express";
import { body } from "express-validator";
import validate from "../middleware/validate.js";

import {
  registerDoctor,
  loginDoctor,
  registerPatient,
  loginPatient,
 
} from "../controllers/authController.js";

import passport from "passport";

const router = express.Router();

// Doctor Routes
router.post(
  "/doctor/register",
  [body("name").notEmpty(), body("email").isEmail(), body("password").isLength({ min: 6 })],
  validate,
  registerDoctor
);

router.post(
  "/doctor/login",
  [body("email").isEmail(), body("password").isLength({ min: 6 })],
  validate,
  loginDoctor
);

// Patient Routes
router.post(
  "/patient/register",
  [body("name").notEmpty(), body("email").isEmail(), body("password").isLength({ min: 6 })],
  validate,
  registerPatient
);

router.post(
  "/patient/login",
  [body("email").isEmail(), body("password").isLength({ min: 6 })],
  validate,
  loginPatient
);


export default router;
