import mongoose from "mongoose";

const appointmentSchema = new mongoose.Schema(
  {
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      required: true,
    },

    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    date: { type: Date, required: true },

    slotStartIso: { type: String, required: true, trim: true },
    slotEndIso: { type: String, required: true, trim: true },

    consultationType: {
      type: String,
      enum: ["Video Consultation", "Voice Call"],
      default: "Video Consultation",
    },

    status: {
      type: String,
      enum: ["Scheduled", "In Progress", "Completed", "Cancelled"],
      default: "Scheduled",
    },

    symptoms: { type: String, trim: true, default: "" },
    notes: { type: String, trim: true, default: "" },
    prescription: { type: String, default: "" },
    zegoRoomId: { type: String, default: "" },

    consultationFees: { type: Number, required: true },
    platformFees: { type: Number, required: true },
    totalAmount: { type: Number, required: true },

    paymentStatus: {
      type: String,
      enum: ["Pending", "Paid", "Refunded"],
      default: "Pending",
    },

    paymentMethod: { type: String, enum: ["Online", "Cash"], default: "Online" },
    paymentDate: { type: Date },

    razorpayOrderId: { type: String },
    razorpayPaymentId: { type: String },
    razorpaySignature: { type: String },

    payoutStatus: {
      type: String,
      enum: ["Pending", "Paid", "Cancelled"],
      default: "Pending",
    },

    payoutDate: { type: Date },
  },
  { timestamps: true }
);

appointmentSchema.index(
  { doctorId: 1, date: 1, slotStartIso: 1 },
  { unique: true }
);
const Appointment = mongoose.model("Appointment", appointmentSchema);
export default Appointment;
