import { Types } from "mongoose";

const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const workspaceInviteSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    workspace: {
      type: Schema.Types.ObjectId,
      ref: "WorkSpace",
      required: true,
    },
    invitedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    skills: {
      type: [String],
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "success"],
      default: "pending",
    },
    expiresAt: {
      type: Date,
      default: () => Date.now() + 1000 * 60 * 60 * 24, // 24h
    },
  },
  {
    timestamps: true,
  },
);

const InviteWorkSpace = mongoose.model(
  "InviteWorkSpace",
  workspaceInviteSchema,
);

export default InviteWorkSpace;
