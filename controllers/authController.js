import bcrypt from "bcryptjs";
import Doctor from "../models/Doctor.js";
import Patient from "../models/User.js";
import passport from "passport";
import { signToken } from "../utils/signToken.js";


export const registerDoctor = async (req, res) => {
  try {
    const exists = await Doctor.findOne({ email: req.body.email });
    if (exists) {
      return res.status(400).json({ success: false, message: "Doctor already exists" });
    }

    const hashed = await bcrypt.hash(req.body.password, 12);
    const doc = await Doctor.create({ ...req.body, password: hashed });

    const token = signToken(doc._id, "doctor");

    return res.status(201).json({
      success: true,
      message: "Doctor registered",
      token,
      user: { id: doc._id, type: "doctor" },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Registration failed",
      error: error.message,
    });
  }
};


export const loginDoctor = async (req, res) => {
  try {
    const doc = await Doctor.findOne({ email: req.body.email });

    if (!doc || !doc.password) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    const match = await bcrypt.compare(req.body.password, doc.password);
    if (!match) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    const token = signToken(doc._id, "doctor");

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: { id: doc._id, type: "doctor" },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Login failed",
      error: error.message,
    });
  }
};


export const registerPatient = async (req, res) => {
  try {
    const exists = await Patient.findOne({ email: req.body.email });
    if (exists) {
      return res.status(400).json({ success: false, message: "Patient already exists" });
    }

    const hashed = await bcrypt.hash(req.body.password, 12);
    const patient = await Patient.create({ ...req.body, password: hashed });

    const token = signToken(patient._id, "patient");

    return res.status(201).json({
      success: true,
      message: "Patient registered",
      token,
      user: { id: patient._id, type: "patient" },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Registration failed",
      error: error.message,
    });
  }
};


export const loginPatient = async (req, res) => {
  try {
    const patient = await Patient.findOne({ email: req.body.email });

    if (!patient || !patient.password) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    const match = await bcrypt.compare(req.body.password, patient.password);
    if (!match) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    const token = signToken(patient._id, "patient");

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: { id: patient._id, type: "patient" },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Login failed",
      error: error.message,
    });
  }
};



