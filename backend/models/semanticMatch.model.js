import mongoose from "mongoose";

// const semanticMatchSchema = new mongoose.Schema(
//   {
//     jobId: { type: mongoose.Schema.Types.ObjectId, ref: "Job", required: true },
//     resumeId: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "User",
//       required: true,
//     },
//     similarityScore: { type: Number, required: true },
//     matchedAt: { type: Date, default: Date.now },
//   },
//   { timestamps: true }
// );

const semanticMatchSchema = new mongoose.Schema({
  jobId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job',
    required: true
  },
  resumeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  similarityScore: {
    type: Number,
    required: true
  },
  matchedAt: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

export const SemanticMatch = mongoose.model(
  "SemanticMatch",
  semanticMatchSchema
);