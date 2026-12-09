
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Organization from "../models/Organization.js";
import { uploadImage } from "../utils/upload.js";

export const signup = async (req, res) => {
  try {
    const { name, email, phone, password, description } = req.body;

    if (!name || name.length < 2)
      return res.status(400).json({ message: "Name must be at least 2 characters" });

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return res.status(400).json({ message: "Invalid email address" });

    if (!phone || !/^\d{10,15}$/.test(phone))
      return res.status(400).json({ message: "Invalid phone number" });

    if (
      !password ||
      typeof password !== "string" ||
      password.length < 8 ||
      !/[a-zA-Z]/.test(password) ||
      !/\d/.test(password)
    )
      return res.status(400).json({
        message: "Password must be at least 8 characters with one letter and one number",
      });

    if (description && description.length > 1000)
      return res.status(400).json({ message: "Description is too long" });

    const existing = await Organization.findOne({ email });

    if (existing)
      return res.status(409).json({ message: "Organization already exists" });

    const passwordHash = await bcrypt.hash(password, 10);
    const logo = req.file ? await uploadImage(req.file) : "";

    const organization = await Organization.create({
      name,
      email,
      phone,
      passwordHash,
      description,
      logo,
    });

    const token = jwt.sign(
      { id: organization._id },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
    );

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(201).json({ user: organization });

  } catch (error) {
    console.error("Signup error:", error);
    return res.status(500).json({ message: error.message });
  }
};


export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return res.status(400).json({ message: "Invalid email address" });

    if (!password)
      return res.status(400).json({ message: "Password is required" });

    const organization = await Organization.findOne({ email }).select("+passwordHash");

    if (!organization)
      return res.status(401).json({ message: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, organization.passwordHash);

    if (!isMatch)
      return res.status(401).json({ message: "Invalid credentials" });

    if (!organization.isActive)
      return res.status(403).json({ message: "Account is deactivated" });

    const token = jwt.sign(
      { id: organization._id },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
    );

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    const user = organization.toObject();
    delete user.passwordHash;

    return res.status(200).json({ user });

  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ message: error.message });
  }
};


export const logout = async (req, res) => {
  try {
    res.clearCookie("token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    });

    return res.status(200).json({ message: "Logged out" });

  } catch (error) {
    console.error("Logout error:", error);
    return res.status(500).json({ message: error.message });
  }
};


export const getMe = async (req, res) => {
  try {
    return res.status(200).json({ user: req.user });

  } catch (error) {
    console.error("Get me error:", error);
    return res.status(500).json({ message: error.message });
  }
};
