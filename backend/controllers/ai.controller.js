// // controller when student upload resume
// import { extractTextFromPDF } from "../utils/pdfParser.js";

// import { pineconeIndex, embeddings } from "../utils/ai.js";
// import {SemanticMatch} from "../models/semanticMatch.model.js";
// import {Job} from "../models/jobs.model.js";
// import cloudinary from "../utils/cloudnary.js";
// import { User } from "../models/user.model.js";



// export const processResume = async (req, res) => {
//     try {
//       const userId = req.id;
//       const file = req.file;
  
//       if (!file) {
//         return res.status(400).json({ message: "No resume uploaded", success: false });
//       }
  
//       // 1. Extract text for embeddings (using pdf2json now ✅)
//       const resumeText = await extractTextFromPDF(file.buffer);
  
//       // 2. Create embedding
//       const vector = await embeddings.embedQuery(resumeText);
  
//       // 3. Upsert into Pinecone
//       await pineconeIndex.upsert([
//         {
//           id: String(userId), 
//           values: vector,
//           metadata: { userId, type: "resume" },
//         },
//       ]);
  
//       // 4. Upload resume PDF to Cloudinary
//       const stream = cloudinary.uploader.upload_stream(
//         {
//           resource_type: "raw",
//           folder: "resumes",
//           public_id: `${userId}-${Date.now()}`,
//         },
//         async (error, result) => {
//           if (error) {
//             console.error("Cloudinary upload error:", error);
//             return res.status(500).json({ message: "Cloud upload failed", success: false });
//           }
  
//           // 5. Save resume URL in MongoDB
//           await User.findByIdAndUpdate(userId, {
//             "profile.resume": result.secure_url,
//             "profile.resumeOriginalName": file.originalname,
//           });
  
//           return res.status(200).json({
//             message: "Resume processed successfully",
//             success: true,
//             fileUrl: result.secure_url,
//           });
//         }
//       );
  
//       stream.end(file.buffer);
  
//     } catch (error) {
//       console.error("Error processing resume:", error);
//       res.status(500).json({ message: "Internal server error", success: false });
//     }
//   };


// // Calculate match between current user's resume and a specific job
// export const getMyJobMatch = async (req, res) => {
//   try {
//     const userId = req.id;
//     const { jobId } = req.params;

//     const job = await Job.findById(jobId);
//     if (!job) {
//       return res.status(404).json({ message: "Job not found", success: false });
//     }

//     // Embed the job description
//     const jobVector = await embeddings.embedQuery(job.description || "");

//     // Try to fetch the user's resume vector from Pinecone
//     let resumeVector = null;
//     try {
//       // Pinecone fetch API varies by SDK version; support object and array forms
//       const fetched = (await (typeof pineconeIndex.fetch === "function"
//         ? pineconeIndex.fetch({ ids: [(userId).toString()] })
//         : pineconeIndex.fetch([(userId).toString()]))) || {};
//       const vectors = fetched.vectors || fetched.records || fetched.data || {};
//       const record = vectors[userId] || vectors?.[0] || null;
//       resumeVector = record?.values || record?.vector || null;
//     } catch (_) {
//       // Fallback: run a broad query and pick the current user if present
//       const queryResult = await pineconeIndex.query({
//         vector: jobVector,
//         topK: 200,
//         includeMetadata: true,
//       });
//       const mine = (queryResult?.matches || []).find((m) => String(m.id) === (userId).toString());
//       resumeVector = mine?.values || null;
//     }

//     if (!Array.isArray(resumeVector) || resumeVector.length === 0) {
//       return res.status(404).json({
//         message: "Resume embedding not found. Please upload your resume first",
//         success: false,
//       });
//     }

//     // Cosine similarity
//     const dot = jobVector.reduce((acc, v, i) => acc + v * (resumeVector[i] || 0), 0);
//     const normA = Math.sqrt(jobVector.reduce((acc, v) => acc + v * v, 0));
//     const normB = Math.sqrt(resumeVector.reduce((acc, v) => acc + v * v, 0));
//     const similarity = normA && normB ? dot / (normA * normB) : 0;
//     const matchPercentage = Math.max(0, Math.min(100, Math.round(similarity * 100)));

//     // Upsert a SemanticMatch record for convenience (optional)
//     try {
//       await SemanticMatch.findOneAndUpdate(
//         { jobId: job._id, resumeId: (userId).toString() },
//         { similarityScore: similarity, matchedAt: new Date() },
//         { upsert: true, new: true }
//       );
//     } catch (_) {}

//     return res.status(200).json({
//       success: true,
//       jobId: String(job._id),
//       similarityScore: similarity,
//       matchPercentage,
//     });
//   } catch (error) {
//     console.error("Error computing job match:", error);
//     return res.status(500).json({ success: false, message: "Internal server error" });
//   }
// };

// // export const processResume = async (req, res) => {
// //   try {
// //     const userId = req.id;
// //     const file = req.file;

// //     if (!file) {
// //       return res.status(400).json({ message: "No resume uploaded", success: false });
// //     }

// //     // 1. Extract text for embeddings
// //     const resumeText = await extractTextFromPDF(file.buffer);

// //     // 2. Create embedding
// //     const vector = await embeddings.embedQuery(resumeText);

// //     // 3. Upsert into Pinecone
// //     await pineconeIndex.upsert([
// //       {
// //         id: userId,
// //         values: vector,
// //         metadata: { userId, type: "resume" },
// //       },
// //     ]);

// //     // 4. Upload resume PDF to Cloudinary
// //     const uploadResult = await cloudinary.uploader.upload_stream(
// //       {
// //         resource_type: "raw", // Important for PDFs
// //         folder: "resumes",
// //         public_id: `${userId}-${Date.now()}`
// //       },
// //       async (error, result) => {
// //         if (error) {
// //           console.error("Cloudinary upload error:", error);
// //           return res.status(500).json({ message: "Cloud upload failed", success: false });
// //         }

// //         // 5. Save resume URL in MongoDB
// //         await User.findByIdAndUpdate(userId, {
// //           "profile.resume": result.secure_url,
// //           "profile.resumeOriginalName": file.originalname,
// //         });

// //         return res.status(200).json({
// //           message: "Resume processed successfully",
// //           success: true,
// //           fileUrl: result.secure_url
// //         });
// //       }
// //     );

// //     // Write file buffer to stream
// //     uploadResult.end(file.buffer);

// //   } catch (error) {
// //     console.error("Error processing resume:", error);
// //     res.status(500).json({ message: "Internal server error", success: false });
// //   }
// // };


// // match resume with jobs 
// // export const matchResumeWithJobs = async (req, res) => {
// //   try {
// //   const {jobId} = req.params;
// //   const job = await Job.findById(jobId);
// //   if (!job) {
// //     return res.status(404).json({ message: "Job not found", success: false });
// //   }
// // //   generate embedding for job description
// //   const vector = await embeddings.embedQuery(job.description);

// //   // Query Pinecone for similar resumes
// //   const queryResult = await pineconeIndex.query({
// //     vector: vector,
// //     topK: 5,
// //     includeMetadata: true,
// //   });
// // //   save to mongodb
// //  for(const match of queryResult.matches){
// //     await SemanticMatch.create({
// //       job: jobId,
// //       resume: match.metadata.userId,
// //       score: match.score,
// //     });
// //   }
// //   return res.status(200).json({ message: "Resume matched with jobs successfully", success: true, results:queryResult.matches });
// //   } catch (error) {
// //     console.error("Error matching resume with jobs:", error);
// //     res.status(500).json({ message: "Internal server error", success: false });
// //   }
// // };
// export const matchResumeWithJobs = async (req, res) => {
//     try {
//       const { jobId } = req.params;
//       const job = await Job.findById(jobId);
      
//       if (!job) {
//         return res.status(404).json({ message: "Job not found", success: false });
//       }
  
//       // Generate embedding for job description
//       const vector = await embeddings.embedQuery(job.description);
  
//       // Query Pinecone for similar resumes
//       const queryResult = await pineconeIndex.query({
//         vector: vector,
//         topK: 5,
//         includeMetadata: true,
//       });
  
//       // Save to MongoDB
//       const matches = [];
//       for (const match of queryResult.matches) {
//         const savedMatch = await SemanticMatch.create({
//           jobId: job._id,
//           resumeId: match.metadata.userId.toString(),
//           similarityScore: match.score,
//           matchedAt: new Date()
//         });
//         matches.push(savedMatch);
//       }
  
//       return res.status(200).json({ 
//         message: "Resume matched with jobs successfully", 
//         success: true, 
//         results: matches 
//       });
//     } catch (error) {
//       console.error("Error matching resume with jobs:", error);
//       res.status(500).json({ 
//         message: "Internal server error", 
//         success: false,
//         error: error.message 
//       });
//     }
//   };


// // Recruiter Views Ranked Candidates

// export const getRankedApplicants = async (req, res) => {
//     try {
//         const { jobId } = req.params;
//         const matches = await SemanticMatch.find({ jobId })
//             .populate("resumeId", "fullname email profile")
//             .populate("jobId", "title company")
//             .sort({ similarityScore: -1 })
//             .lean();

//         return res.status(200).json({
//             success: true,
//             matches: matches.map(match => ({
//                 ...match,
//                 job: match.jobId.title,
//                 company: match.jobId.company,
//                 matchPercentage: Math.round(match.similarityScore * 100)
//             }))
//         });
//     } catch (error) {
//         console.error("Error getting ranked applicants:", error);
//         return res.status(500).json({
//             success: false,
//             message: "Error fetching ranked applicants",
//             error: error.message
//         });
//     }
// };
  
import { extractTextFromPDF } from "../utils/pdfParser.js";
import { pineconeIndex, embeddings } from "../utils/ai.js";
import { SemanticMatch } from "../models/semanticMatch.model.js";
import { Job } from "../models/jobs.model.js";
import cloudinary from "../utils/cloudnary.js";
import { User } from "../models/user.model.js";
import fetch from "node-fetch";

// ========== Student Upload Resume ==========
export const processResume = async (req, res) => {
  try {
    const userId = String(req.id);
    const file = req.file;

    if (!file) {
      return res.status(400).json({ message: "No resume uploaded", success: false });
    }

    // 1. Extract text
    const resumeText = await extractTextFromPDF(file.buffer);

    // 2. Embed resume
    const vector = await embeddings.embedQuery(resumeText);

    // 3. Upsert into Pinecone
    await pineconeIndex.upsert([
      {
        id: userId,
        values: vector,
        metadata: { userId, type: "resume" },
      },
    ]);

    // 4. Upload resume PDF to Cloudinary
    const stream = cloudinary.uploader.upload_stream(
      {
        resource_type: "raw",
        folder: "resumes",
        public_id: `${userId}-${Date.now()}`,
      },
      async (error, result) => {
        if (error) {
          console.error("Cloudinary upload error:", error);
          return res.status(500).json({ message: "Cloud upload failed", success: false });
        }

        // 5. Save resume URL in MongoDB
        await User.findByIdAndUpdate(userId, {
          "profile.resume": result.secure_url,
          "profile.resumeOriginalName": file.originalname,
        });

        return res.status(200).json({
          message: "Resume processed successfully",
          success: true,
          fileUrl: result.secure_url,
        });
      }
    );

    stream.end(file.buffer);
  } catch (error) {
    console.error("Error processing resume:", error);
    res.status(500).json({ message: "Internal server error", success: false });
  }
};

// ========== Student Check Own Match ==========
export const getMyJobMatch = async (req, res) => {
  try {
    const userId = String(req.id);
    const { jobId } = req.params;

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: "Job not found", success: false });
    }

    // Embed job description
    const jobVector = await embeddings.embedQuery(job.description || "");

    // Fetch user's resume vector from Pinecone
    let resumeVector = null;
    try {
      const fetched = await pineconeIndex.fetch({ ids: [userId] });
      resumeVector = fetched.vectors?.[userId]?.values || null;
    } catch (_) {
      resumeVector = null;
    }

    // 🔄 Auto-fallback: rebuild embedding if missing
    if (!resumeVector) {
      const user = await User.findById(userId);
      if (user?.profile?.resume) {
        try {
          const response = await fetch(user.profile.resume);
          const buffer = Buffer.from(await response.arrayBuffer());
          const text = await extractTextFromPDF(buffer);
          const vector = await embeddings.embedQuery(text);

          await pineconeIndex.upsert([{ id: userId, values: vector }]);
          resumeVector = vector;
        } catch (err) {
          console.error("Fallback resume embedding failed:", err);
        }
      }
    }

    if (!Array.isArray(resumeVector) || resumeVector.length === 0) {
      return res.status(404).json({
        message: "Resume embedding not found. Please upload your resume first",
        success: false,
      });
    }

    // Cosine similarity
    const dot = jobVector.reduce((acc, v, i) => acc + v * (resumeVector[i] || 0), 0);
    const normA = Math.sqrt(jobVector.reduce((acc, v) => acc + v * v, 0));
    const normB = Math.sqrt(resumeVector.reduce((acc, v) => acc + v * v, 0));
    const similarity = normA && normB ? dot / (normA * normB) : 0;
    const matchPercentage = Math.max(0, Math.min(100, Math.round(similarity * 100)));

    // Save match to MongoDB
    try {
      await SemanticMatch.findOneAndUpdate(
        { jobId: job._id, resumeId: userId },
        { similarityScore: similarity, matchedAt: new Date() },
        { upsert: true, new: true }
      );
    } catch (_) {}

    return res.status(200).json({
      success: true,
      jobId: String(job._id),
      similarityScore: similarity,
      matchPercentage,
    });
  } catch (error) {
    console.error("Error computing job match:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// ========== Recruiter Match Resumes With Job ==========
export const matchResumeWithJobs = async (req, res) => {
  try {
    const { jobId } = req.params;
    const job = await Job.findById(jobId);

    if (!job) {
      return res.status(404).json({ message: "Job not found", success: false });
    }

    // Embed job description
    const vector = await embeddings.embedQuery(job.description);

    // Query Pinecone
    const queryResult = await pineconeIndex.query({
      vector: vector,
      topK: 5,
      includeMetadata: true,
    });

    // Save matches
    const matches = [];
    for (const match of queryResult.matches) {
      const savedMatch = await SemanticMatch.findOneAndUpdate(
        { jobId: job._id, resumeId: match.metadata.userId },
        {
          similarityScore: match.score,
          matchedAt: new Date(),
        },
        { upsert: true, new: true }
      );
      matches.push({
        ...savedMatch.toObject(),
        matchPercentage: Math.round(match.score * 100),
      });
    }

    return res.status(200).json({
      message: "Resume matched with jobs successfully",
      success: true,
      results: matches,
    });
  } catch (error) {
    console.error("Error matching resume with jobs:", error);
    res.status(500).json({
      message: "Internal server error",
      success: false,
      error: error.message,
    });
  }
};

// ========== Recruiter View Ranked Applicants ==========
export const getRankedApplicants = async (req, res) => {
  try {
    const { jobId } = req.params;
    const matches = await SemanticMatch.find({ jobId })
      .populate("resumeId", "fullname email profile")
      .sort({ similarityScore: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      matches: matches.map((match) => ({
        ...match,
        matchPercentage: Math.round(match.similarityScore * 100),
      })),
    });
  } catch (error) {
    console.error("Error getting ranked applicants:", error);
    return res.status(500).json({
      success: false,
      message: "Error fetching ranked applicants",
      error: error.message,
    });
  }
};
