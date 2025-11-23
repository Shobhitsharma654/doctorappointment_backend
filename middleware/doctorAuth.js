import jwt from "jsonwebtoken";

export const doctorAuth = (req, res, next) => {
  try {
    const token = req.cookies.token;

    if (!token) return res.redirect("/doctor/login");

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.role !== "doctor") {
      return res.redirect("/doctor/login");
    }

    req.doctor = { _id: decoded._id };
    next();

  } catch (error) {
    return res.redirect("/doctor/login");
  }
};
