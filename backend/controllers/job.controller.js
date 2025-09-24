import { Job } from "./../models/jobs.model.js";
import { Application } from "../models/application.model.js";
// post job by the admin
// export const postJob = async (req, res) => {
//     try {
//         const { title, description, requirements, salary, location, jobType, experience, position, companyId } = req.body;

//        if(!title || !description || !requirements || !salary || !location || !jobType || !experience || !position || !companyId){
//         return res.status(400).json({ message: 'All fields are required',success:false });
//        }
//         const job = await Job.create({
//             title,
//             description,
//             requirements,
//             salary,
//             experience,
//             location,
//             jobType,
//             position,
//             company:companyId,
//             created_by:req.id
//         });

//         return res.status(201).json({ message: 'new job created sucessfully', job,success:true });
//     } catch (error) {
//         console.error('Error posting job:', error);
//         return res.status(500).json({ error: 'Internal server error',success:false });
//     }
// };
export const postJob = async (req, res) => {
  try {
    const {
      title,
      description,
      requirements,
      salary,
      location,
      jobType,
      experience,
      experienceLevel, // Added
      position,
      companyId,
    } = req.body;

    if (
      !title ||
      !description ||
      !requirements ||
      !salary ||
      !location ||
      !jobType ||
      !experience ||
      !experienceLevel ||
      !position ||
      !companyId
    ) {
      return res.status(400).json({
        message: "All fields are required",
        success: false,
      });
    }

    // Convert requirements to array if it's a string
    const requirementsArray = Array.isArray(requirements)
      ? requirements
      : requirements.split(",").map((item) => item.trim());

    const job = await Job.create({
      title,
      description,
      requirements: requirementsArray, // Now an array
      salary: Number(salary),
      experience: Number(experience), // Convert to number
      experienceLevel: Number(experienceLevel), // Added
      location,
      jobType,
      position: Number(position), // Convert to number
      company: companyId,
      created_by: req.id,
    });

    return res.status(201).json({
      message: "New job created successfully",
      job,
      success: true,
    });
  } catch (error) {
    console.error("Error posting job:", error);
    return res.status(500).json({
      message: "Internal server error",
      error: error.message,
      success: false,
    });
  }
};

// get all jobs
export const getAllJobs = async (req, res) => {
  try {
    const keyword = req.query.keyword || "";
    const query = {
      $or: [
        { title: { $regex: keyword, $options: "i" } },
        { description: { $regex: keyword, $options: "i" } },
      ],
    };

    const jobs = await Job.find(query)
      .populate("company").
      populate({path:"applications", populate:{path:"applicant"}})
      .sort({ createdAt: -1 });

    if (!jobs || jobs.length === 0) {
      return res.status(404).json({
        message: "Jobs not found.",
        success: false,
      });
    }

    return res.status(200).json({
      jobs,
      success: true,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Server error",
      success: false,
    });
  }
};

export const getJobById = async (req, res) => {
  try {
    const jobId = req.params.id;
    const job = await Job.findById(jobId)
      .populate({
        path: "applications",
      })
      .populate({
        path: "company",
      });
    if (!job) {
      return res.status(404).json({
        message: "Jobs not found.",
        success: false,
      });
    }
    return res.status(200).json({ job, success: true });
  } catch (error) {
    console.log(error);
  }
};

// admin ne kitni jobs create kr li hai
export const getAdminJobs = async (req, res) => {
  try {
    const adminId = req.id;
    const jobs = await Job.find({ created_by: adminId }).populate({
      path: "company",
      createdAt: -1,
    });
    if (!jobs) {
      return res.status(404).json({
        message: "Jobs not found.",
        success: false,
      });
    }
    return res.status(200).json({
      jobs,
      success: true,
    });
  } catch (error) {
    console.log(error);
  }
};
