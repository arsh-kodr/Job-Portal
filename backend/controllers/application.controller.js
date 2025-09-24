import {Application} from './../models/application.model.js';
import {Job} from './../models/jobs.model.js';
import {Company} from './../models/company.model.js';

export const applyToJob = async (req, res) => {
    try {
        const { jobId } = req.params;
        const userId  = req.id ;
        if(!jobId){
            return res.status(400).json({ message: "Job ID is required" });
        }

        // check user apllied already or not 
        const existingApplication = await Application.findOne({job:jobId, applicant:userId});
        if(existingApplication){
            return res.status(400).json({ message: "You have already applied for this job", success:false });
        }

        // check if job exist 
      
        const job = await Job.findById(jobId);
        if (!job) {
            return res.status(404).json({ message: "Job not found", success:false });
        }
        // create application
        const application = await Application.create({
            job:jobId,
            applicant:userId,
            
        });
        job.applications.push(application._id);
        await job.save();

       
        res.status(201).json({ message: "Application submitted successfully", success:true });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Internal server error", success:false });
    }
};

export const getAppliedJobs = async (req, res) => {
    try {
        const userId = req.id;
        const applications = await Application.find({ applicant: userId })
        .populate({
          path: 'job',
          populate: {
            path: 'company',
            select: 'name'  // Only include the fields you need
          }
        })
        .populate({
          path: 'applicant',
          select: 'fullname'
        });
        if (!applications) {
            return res.status(404).json({ message: "Applications not found", success:false });
        }
        return res.status(200).json({ applications, success:true });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Internal server error", success:false });
    }
};

// adminc check how many user have applied 
export const getApplicants = async (req,res) => {
    try {
        const jobId = req.params.id;
        const job = await Job.findById(jobId).populate({
            path:'applications',
            options:{sort:{createdAt:-1}},
            populate:{
                path:'applicant'
            }
        });
        if(!job){
            return res.status(404).json({
                message:'Job not found.',
                success:false
            })
        };
        return res.status(200).json({
            job, 
            succees:true
        });
    } catch (error) {
        console.log(error);
    }
}

export const updateApplicationStatus = async (req, res) => {
    try {
        const { applicationId } = req.params;
        const { status } = req.body;
        const application = await Application.findById(applicationId);
        if (!application) {
            return res.status(404).json({ message: "Application not found", success:false });
        }
        application.status = status.toLowerCase();
        await application.save();
        res.status(200).json({ message: "Application status updated successfully", success:true });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Internal server error", success:false });
    }
};