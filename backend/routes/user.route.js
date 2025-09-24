import express from "express";
import isAuthenticated from "../middlewares/isAuthenticated.js";
import { registerUser, loginUser, logoutUser, updateProfile } from "../controllers/user.controller.js";
import { singleUpload } from "../middlewares/multer.js";

const router = express.Router();

// Auth routes
router.post("/auth/register", singleUpload, registerUser);
router.post("/auth/login", loginUser);
router.post("/auth/logout", logoutUser);

// User routes
router.patch("/update/profile", isAuthenticated, singleUpload, updateProfile);

export default router;
