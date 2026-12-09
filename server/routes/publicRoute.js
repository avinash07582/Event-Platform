import express from "express";
import { getPublicEvent } from "../controllers/publicController.js";

const publicRoutes = express.Router();

// No login needed for anything in this file
publicRoutes.get("/events/:slug", getPublicEvent);

export default  publicRoutes;