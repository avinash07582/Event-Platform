import jwt from "jsonwebtoken";
import Organization from "../models/Organization.js";


export const protect = async (req, res, next) => {
  try {
   
    const token = req.cookies.token;

   
    if (!token) {
      return res.status(401).json({ message: "Not authorized, please log in" });
    }

   
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      return res
        .status(401)
        .json({ message: "Session expired, please log in again" });
    }

   
    const user = await Organization.findById(decoded.id).select("-passwordHash");

    // 5. Reject if the user is unknown or deactivated
    if (!user || !user.isActive) {
      return res.status(401).json({ message: "Not authorized, please log in" });
    }

   
    req.user = user;

  
    next();
  } catch (error) {
    console.error("Auth middleware error:", error);
    return res.status(401).json({ message: "Not authorized, please log in" });
  }
};
