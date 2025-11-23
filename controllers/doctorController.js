import Doctor from "../models/Doctor.js";
import Appointment from "../models/Appointment.js";


export const listDoctors = async (req, res) => {
  try {
    const {
      search,
      specialization,
      city,
      category,
      minFees,
      maxFees,
      sortBy = "createdAt",
      sortOrder = "desc",
      page = 1,
      limit = 20,
    } = req.query;

    const filter = { isVerified: true };

    if (specialization)
      filter.specialization = new RegExp(`^${specialization}$`, "i");

    if (city) filter["hospitalInfo.city"] = new RegExp(city, "i");

    if (category) filter.category = category;

    if (minFees || maxFees) {
      filter.fees = {};
      if (minFees) filter.fees.$gte = Number(minFees);
      if (maxFees) filter.fees.$lte = Number(maxFees);
    }

    if (search) {
      filter.$or = [
        { name: new RegExp(search, "i") },
        { specialization: new RegExp(search, "i") },
        { "hospitalInfo.name": new RegExp(search, "i") },
      ];
    }

    const sort = { [sortBy]: sortOrder === "asc" ? 1 : -1 };
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      Doctor.find(filter).select("-password -googleId").sort(sort).skip(skip).limit(Number(limit)),
      Doctor.countDocuments(filter),
    ]);

    return res.ok(items, "Doctors fetched successfully", {
      page: Number(page),
      limit: Number(limit),
      total,
    });
  } catch (error) {
    return res.serverError("Doctor fetch failed", [error.message]);
  }
};

export const getDoctorProfile = async (req, res) => {
  const doctor = await Doctor.findById(req.user._id).select("-password -googleId");
  return res.ok(doctor, "Profile fetched");
};


export const updateDoctorProfile = async (req, res) => {
  try {
    const updated = { ...req.body };
    delete updated.password;
    updated.isVerified = true;

    const doctor = await Doctor.findByIdAndUpdate(req.user._id, updated, {
      new: true,
    }).select("-password -googleId");

    return res.ok(doctor, "Profile updated");
  } catch (error) {
    return res.serverError("Update failed", [error.message]);
  }
};


export const getDoctorDashboard = async (req, res) => {
  try {
    const doctorId = req.auth.id;
    const now = new Date();

    const startOfDay = new Date(now.setHours(0, 0, 0, 0));
    const endOfDay = new Date(now.setHours(23, 59, 59, 999));

    const doctor = await Doctor.findById(doctorId).select("-password -googleId").lean();
    if (!doctor) return res.notFound("Doctor not found");

    const todayAppointments = await Appointment.find({
      doctorId,
      slotStartIso: { $gte: startOfDay, $lte: endOfDay },
      status: { $ne: "Cancelled" },
    })
      .populate("patientId", "name profileImage age email phone")
      .populate("doctorId", "name fees profileImage specialization")
      .sort({ slotStartIso: 1 });

    const upcomingAppointments = await Appointment.find({
      doctorId,
      slotStartIso: { $gt: endOfDay },
      status: { $ne: "Cancelled" },
    })
      .populate("patientId", "name profileImage age email phone")
      .populate("doctorId", "name fees profileImage specialization")
      .sort({ slotStartIso: 1 })
      .limit(5);

    const totalPatients = await Appointment.distinct("patientId", { doctorId }).then(
      (ids) => ids.length
    );

    const completedCount = await Appointment.countDocuments({
      doctorId,
      status: "Completed",
    });

    const revenueAppointments = await Appointment.find({
      doctorId,
      status: "Completed",
    });

    const totalRevenue = revenueAppointments.reduce(
      (sum, apt) => sum + (apt.fees || doctor.fees || 0),
      0
    );

    const dashboardData = {
      user: {
        name: doctor.name,
        fees: doctor.fees,
        profileImage: doctor.profileImage,
        specialization: doctor.specialization,
        hospitalInfo: doctor.hospitalInfo,
      },
      stats: {
        totalPatients,
        todayAppointments: todayAppointments.length,
        totalRevenue,
        completedAppointments: completedCount,
        averageRating: 4.8,
      },
      todayAppointments,
      upcomingAppointments,
      performance: {
        patientSatisfaction: 4.8,
        completionRate: 98,
        responseTime: "< 2min",
      },
    };

    return res.ok(dashboardData, "Dashboard data retrieved");
  } catch (error) {
    return res.serverError("Failed to fetch dashboard", [error.message]);
  }
};


export const getDoctorById = async (req, res) => {
  try {
    const doc = await Doctor.findById(req.params.doctorId)
      .select("-password -googleId")
      .lean();

    if (!doc) return res.notFound("Doctor not found");

    return res.ok(doc, "Doctor details fetched");
  } catch (error) {
    return res.serverError("Fetch doctor error", [error.message]);
  }
};
