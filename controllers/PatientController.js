import Patient from "../models/User.js";
import { computeAgeFromDob } from "../utils/date.js";


export const getPatientProfile = async (req, res) => {
  try {
    const patient = await Patient.findById(req.user._id).select(
      "-password -googleId"
    );

    if (!patient) return res.notFound("Patient not found");

    return res.ok(patient, "Profile fetched");
  } catch (error) {
    return res.serverError("Failed to fetch profile", [error.message]);
  }
};


export const updatePatientProfile = async (req, res) => {
  try {
    const updateData = { ...req.body };

    if (updateData.dob) {
      updateData.age = computeAgeFromDob(updateData.dob);
    }

    delete updateData.password; 
    updateData.isVerified = true;

    const updatedPatient = await Patient.findByIdAndUpdate(
      req.user._id,
      updateData,
      { new: true }
    ).select("-password -googleId");

    if (!updatedPatient) return res.notFound("Patient not found");

    return res.ok(updatedPatient, "Profile updated successfully");
  } catch (error) {
    return res.serverError("Update failed", [error.message]);
  }
};
