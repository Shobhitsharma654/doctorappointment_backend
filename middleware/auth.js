import jwt from "jsonwebtoken";
import Doctor from "../models/Doctor.js";
import Patient from "../models/User.js";

export const authenticate = async (req, res, next) => {
  try {
    const header = req.headers.authorization;

    if (!header || !header.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Missing or invalid token" });
    }

    const token = header.split(" ")[1];

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        message: "Server error: Missing JWT secret",
      });
    }

    const decode = jwt.verify(token, process.env.JWT_SECRET);

    req.auth = decode; // { id, type }

    let user = null;

    if (decode.type === "doctor") {
      user = await Doctor.findById(decode.id).select("-password");
    } else if (decode.type === "patient") {
      user = await Patient.findById(decode.id).select("-password");
    }

    if (!user) {
      return res.status(401).json({ message: "Invalid or expired user" });
    }

    req.user = user;

    next();
  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token",
      error: error.message,
    });
  }
};

export const requireRole = (role) => (req, res, next) => {
  if (!req.auth || req.auth.type !== role) {
    return res.status(403).json({
      message: "Insufficient role permissions",
    });
  }
  next();
};
