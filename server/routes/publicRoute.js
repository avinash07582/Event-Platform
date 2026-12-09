import express from "express";
import { getPublicEvent, getRegistrationInfo, registerForEvent } from "../controllers/publicController.js";

const publicRoutes = express.Router();

// No login needed for anything in this file
publicRoutes.get("/events/:slug", getPublicEvent);
publicRoutes.post("/events/:slug/register", registerForEvent);
publicRoutes.get("/registrations/:registrationId", getRegistrationInfo);

export default  publicRoutes;