import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import Doctor from "../models/Doctor.js";
import Patient from "../models/User.js";
import Appointment from "../models/Appointment.js";

export const adminLogin = async (req, res) => {
  const { email, password } = req.body;

  try {
    if (
      email !== process.env.ADMIN_EMAIL ||
      password !== process.env.ADMIN_PASSWORD
    ) {
      return res.unauthorized("Invalid admin credentials");
    }

    const token = jwt.sign(
      { role: "admin", email },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.ok({ token }, "Admin logged in successfully");
  } catch (error) {
    return res.serverError("Admin login error", [error.message]);
  }
};

export const adminDashboard = async (req, res) => {
  try {
    const totalDoctors = await Doctor.countDocuments({});
    const totalPatients = await Patient.countDocuments({});
    const totalAppointments = await Appointment.countDocuments({});
    const completedAppointments = await Appointment.countDocuments({
      status: "Completed",
    });

    return res.ok(
      {
        totalDoctors,
        totalPatients,
        totalAppointments,
        completedAppointments,
      },
      "Admin dashboard summary"
    );
  } catch (error) {
    return res.serverError("Failed to load summary", [error.message]);
  }
};

export const getAllDoctors = async (req, res) => {
  try {
    const doctors = await Doctor.find().select("-password -googleId");
    return res.ok(doctors, "Doctors fetched successfully");
  } catch (error) {
    return res.serverError("Fetch doctors failed", [error.message]);
  }
};

export const updateDoctorStatus = async (req, res) => {
  try {
    const { doctorId } = req.params;
    const { isActive } = req.body;

    const doctor = await Doctor.findByIdAndUpdate(
      doctorId,
      { isActive },
      { new: true }
    ).select("-password -googleId");

    if (!doctor) return res.notFound("Doctor not found");

    return res.ok(
      doctor,
      isActive ? "Doctor Activated" : "Doctor Blocked"
    );
  } catch (error) {
    return res.serverError("Failed to update doctor status", [error.message]);
  }
};

export const getAllPatients = async (req, res) => {
  try {
    const patients = await Patient.find().select("-password -googleId");
    return res.ok(patients, "Patients fetched successfully");
  } catch (error) {
    return res.serverError("Failed to fetch patients", [error.message]);
  }
};



export const getAllAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find()
      .populate("patientId", "name email profileImage")
      .populate("doctorId", "name specialization fees profileImage");

    return res.ok(appointments, "Appointments fetched");
  } catch (error) {
    return res.serverError("Failed to fetch appointments", [error.message]);
  }
};
