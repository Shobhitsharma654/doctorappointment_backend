import Appointment from "../models/Appointment.js";

export const getDoctorAppointments = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = { doctorId: req.auth.id };

    if (status) {
      const statusArray = Array.isArray(status) ? status : [status];
      filter.status = { $in: statusArray };
    }

    const appointments = await Appointment.find(filter)
      .populate("patientId", "name email phone dob age profileImage")
      .populate("doctorId", "name fees phone specialization profileImage hospitalInfo")
      .sort({ slotStartIso: 1, slotEndIso: 1 });

    return res.ok(appointments, "Appointments fetched successfully");
  } catch (error) {
    return res.serverError("Failed to fetch appointments", [error.message]);
  }
};


export const getPatientAppointments = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = { patientId: req.auth.id };

    if (status) {
      const statusArray = Array.isArray(status) ? status : [status];
      filter.status = { $in: statusArray };
    }

    const appointments = await Appointment.find(filter)
      .populate("doctorId", "name fees phone specialization hospitalInfo profileImage")
      .populate("patientId", "name email profileImage")
      .sort({ slotStartIso: 1, slotEndIso: 1 });

    return res.ok(appointments, "Appointments fetched successfully");
  } catch (error) {
    return res.serverError("Failed to fetch appointments", [error.message]);
  }
};


export const getBookedSlots = async (req, res) => {
  try {
    const { doctorId, date } = req.params;

    const startDay = new Date(date);
    startDay.setHours(0, 0, 0, 0);

    const endDay = new Date(date);
    endDay.setHours(23, 59, 59, 999);

    const bookings = await Appointment.find({
      doctorId,
      slotStartIso: { $gte: startDay, $lte: endDay },
      status: { $ne: "Cancelled" },
    }).select("slotStartIso");

    const slots = bookings.map((b) => b.slotStartIso);

    return res.ok(slots, "Booked slots fetched");
  } catch (error) {
    return res.serverError("Failed to fetch booked slots", [error.message]);
  }
};

export const bookAppointment = async (req, res) => {
  try {
    const {
      doctorId,
      slotStartIso,
      slotEndIso,
      date,
      consultationType,
      symptoms,
      consultationFees,
      platformFees,
      totalAmount,
    } = req.body;

    const conflict = await Appointment.findOne({
      doctorId,
      status: { $in: ["Scheduled", "In Progress"] },
      $or: [
        {
          slotStartIso: { $lt: new Date(slotEndIso) },
          slotEndIso: { $gt: new Date(slotStartIso) },
        },
      ],
    });

    if (conflict) return res.forbidden("This time slot is already booked");

    const zegoRoomId = `room_${Date.now()}_${Math.random()
      .toString(36)
      .slice(2, 9)}`;

    const appointment = await Appointment.create({
      doctorId,
      patientId: req.auth.id,
      date: new Date(date),
      slotStartIso: new Date(slotStartIso),
      slotEndIso: new Date(slotEndIso),
      consultationType,
      symptoms,
      zegoRoomId,
      status: "Scheduled",
      consultationFees,
      platformFees,
      totalAmount,
      paymentStatus: "Pending",
      payoutStatus: "Pending",
    });

    await appointment.populate("doctorId", "name fees phone specialization hospitalInfo profileImage");
    await appointment.populate("patientId", "name email");

    return res.created(appointment, "Appointment booked successfully");
  } catch (error) {
    return res.serverError("Failed to book appointment", [error.message]);
  }
};


export const joinConsultation = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate("patientId", "name")
      .populate("doctorId", "name");

    if (!appointment) return res.notFound("Appointment not found");

    appointment.status = "In Progress";
    await appointment.save();

    return res.ok(
      { roomId: appointment.zegoRoomId, appointment },
      "Consultation joined"
    );
  } catch (error) {
    return res.serverError("Failed to join consultation", [error.message]);
  }
};

export const endConsultation = async (req, res) => {
  try {
    const { prescription, notes } = req.body;

    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      {
        status: "Completed",
        prescription,
        notes,
        updatedAt: new Date(),
      },
      { new: true }
    ).populate("patientId doctorId");

    if (!appointment) return res.notFound("Appointment not found");

    return res.ok(appointment, "Consultation completed");
  } catch (error) {
    return res.serverError("Failed to end consultation", [error.message]);
  }
};


export const updateAppointmentStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const appointment = await Appointment.findById(req.params.id).populate(
      "patientId doctorId"
    );

    if (!appointment) return res.notFound("Appointment not found");

    if (appointment.doctorId._id.toString() !== req.auth.id) {
      return res.forbidden("Access denied");
    }

    appointment.status = status;
    appointment.updatedAt = new Date();
    await appointment.save();

    return res.ok(appointment, "Status updated successfully");
  } catch (error) {
    return res.serverError("Failed to update status", [error.message]);
  }
};


export const getAppointmentById = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate("patientId", "name email phone dob age profileImage")
      .populate(
        "doctorId",
        "name fees phone specialization hospitalInfo profileImage"
      );

    if (!appointment) return res.notFound("Appointment not found");

    const userRole = req.auth.type;

    if (
      (userRole === "doctor" &&
        appointment.doctorId._id.toString() !== req.auth.id) ||
      (userRole === "patient" &&
        appointment.patientId._id.toString() !== req.auth.id)
    ) {
      return res.forbidden("Access denied");
    }

    return res.ok(appointment, "Appointment fetched");
  } catch (error) {
    return res.serverError("Failed to get appointment", [error.message]);
  }
};
