import express from "express";
import {postJob, getAllJobs, getJobById, getAdminJobs} from "../controllers/job.controller.js";
import isAuthenticated from "../middlewares/isAuthenticated.js";
const router = express.Router();


router.use(isAuthenticated)

router.post("/post", postJob);
router.get("/get", getAllJobs);
router.get("/get/:id", getJobById);
router.get("/admin", getAdminJobs);


export default router;
