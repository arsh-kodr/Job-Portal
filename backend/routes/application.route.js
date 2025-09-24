import express from "express";
import { applyToJob, getAppliedJobs, getApplicants, updateApplicationStatus } from "../controllers/application.controller.js";
import isAuthenticated from "../middlewares/isAuthenticated.js";
const router = express.Router();
router.use(isAuthenticated);
router.post("/apply/:jobId", applyToJob);
router.get("/get", getAppliedJobs);

// admins routes
router.get("/get/:id", getApplicants);
router.patch("/update/:id", updateApplicationStatus);

export default router;
