import jwt from "jsonwebtoken";

export const signToken = (id, type) => {
  if (!id) throw new Error("JWT ERROR: id is undefined");
  if (!type) throw new Error("JWT ERROR: type is undefined");

  if (!process.env.JWT_SECRET) {
    throw new Error("JWT ERROR: Missing JWT_SECRET in .env");
  }

  return jwt.sign({ id, type }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
};
