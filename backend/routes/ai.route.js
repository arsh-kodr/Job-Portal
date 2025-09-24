import express from "express";
import isAuthenticated from "../middlewares/isAuthenticated.js";
import { processResume, matchResumeWithJobs, getRankedApplicants, getMyJobMatch } from "../controllers/ai.controller.js";
import { singleUpload } from "../middlewares/multer.js";

const router = express.Router();

router.post("/process-resume", isAuthenticated, singleUpload, processResume);
router.post("/match-resume-with-jobs/:jobId", isAuthenticated, matchResumeWithJobs);
router.get("/get-ranked-applicants/:jobId", isAuthenticated, getRankedApplicants);
router.get("/my-match/:jobId", isAuthenticated, getMyJobMatch);

export default router;
