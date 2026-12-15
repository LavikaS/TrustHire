import mongoose from "mongoose";

const applicationSchema = new mongoose.Schema(
  {
    company: { type: String, required: true, trim: true, maxlength: 120 },
    role: { type: String, required: true, trim: true, maxlength: 120 },
    source: { type: String, trim: true, maxlength: 300, default: "" },
    appliedAt: { type: Date, required: true, default: Date.now },
    status: {
      type: String,
      enum: ["applied", "screening", "interview", "offer", "rejected", "withdrawn", "ghosted"],
      default: "applied"
    },
    lastResponseAt: { type: Date, default: null },
    notes: { type: String, trim: true, maxlength: 2000, default: "" }
  },
  { timestamps: true }
);

export default mongoose.model("Application", applicationSchema);
