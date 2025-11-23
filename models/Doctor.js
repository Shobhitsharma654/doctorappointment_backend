import mongoose from "mongoose";

const doctorSchema = new mongoose.Schema({
  name: { type: String, required: true },
  gender: { type: String, enum: ["Male", "Female", "Other"]},
  email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
//   phone: { type: String, required: true },
 

  specialization: String,
  experience: Number,
  qualification: String,
  categories: [String],
  about: String,

  hospitalName: String,
  hospitalAddress: String,
  city: String,

  startDate: String,
  endDate: String,
  slotDuration: String,

  workingHours: [
    {
      start: String,
      end: String,
    }
  ],

  excludedDays: [Number],

  isOnboarded: { type: Boolean, default: false }
});
const Doctor = mongoose.model("Doctor", doctorSchema);
export default Doctor;
