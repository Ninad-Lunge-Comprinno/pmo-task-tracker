import mongoose from "mongoose";

const teamMemberSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
    },
    role: {
      type: String,
      trim: true,
      default: "Contributor",
    },
    capacity: {
      type: Number,
      min: 1,
      max: 20,
      default: 5,
    },
    slackId: {
      type: String,
      trim: true,
      default: "",
    },
    active: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

teamMemberSchema.index({ name: 1 }, { unique: true });

export const TeamMember = mongoose.model("TeamMember", teamMemberSchema);
