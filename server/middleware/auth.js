import jwt from "jsonwebtoken";
import Organization from "../models/Organization.js";

/**
 * Protect routes by verifying the JWT stored in the httpOnly "token" cookie.
 */
export const protect = async (req, res, next) => {
  try {
    // 1. Read the token from the httpOnly cookie
    const token = req.cookies.token;

    // 2. Reject the request if no token cookie was sent
    if (!token) {
      return res.status(401).json({ message: "Not authorized, please log in" });
    }

    // 3. Verify the token; decoded contains id, iat, and exp
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      return res
        .status(401)
        .json({ message: "Session expired, please log in again" });
    }

    // 4. Load the Organization user from MongoDB without passwordHash
    const user = await Organization.findById(decoded.id).select("-passwordHash");

    // 5. Reject if the user is unknown or deactivated
    if (!user || !user.isActive) {
      return res.status(401).json({ message: "Not authorized, please log in" });
    }

    // 6. Store the logged-in user on req.user
    req.user = user;

    // 7. Continue to the next middleware or route handler
    next();
  } catch (error) {
    console.error("Auth middleware error:", error);
    return res.status(401).json({ message: "Not authorized, please log in" });
  }
};
