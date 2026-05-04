import mongoose from "mongoose";

const actionSchema = new mongoose.Schema(
  {
    text: {
      type: String,
      required: true,
      trim: true,
    },
    owners: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "TeamMember",
      },
    ],
    externalOwners: [
      {
        type: String,
        trim: true,
      },
    ],
    dueDate: {
      type: Date,
    },
    progress: {
      type: Number,
      min: 0,
      max: 100,
    },
    status: {
      type: String,
      enum: ["open", "in-progress", "done", "blocked"],
      default: "open",
    },
  },
  { timestamps: true },
);

const projectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      enum: ["ongoing", "presales"],
      default: "ongoing",
    },
    status: {
      type: String,
      enum: ["on-track", "at-risk", "blocked", "waiting"],
      default: "on-track",
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    actions: [actionSchema],
  },
  { timestamps: true },
);

projectSchema.index({ name: 1 }, { unique: true });

export const Project = mongoose.model("Project", projectSchema);
