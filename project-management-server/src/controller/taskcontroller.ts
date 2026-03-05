import { NextFunction, Request, Response } from "express";
import { io } from "../app";
import TaskschemaData from "../model/task";
import { getUserSocket } from "../socket/onlineusers";
import { runTaskGraph } from "../ai/task.graph";
import User from "../model/user";
import mongoose from "mongoose";
import { json } from "node:stream/consumers";

function escapeRegex(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function normalizeName(name: string) {
  return name.replace(/^@/, "").trim().toLowerCase();
}

// create a Task
export const createTaskFromMessage = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { message, workspaceId } = req.body;

    if (!message.startsWith("/")) {
      return res.status(200).json({
        success: true,
        aiTriggered: false,
        message: "Normal chat message",
      });
    }

    const cleanMessage = message.slice(1);

    // Run AI Graph
    const aiResult = await runTaskGraph(cleanMessage);

    console.log("🧠 AI RESULT:", aiResult);

    const { title, assignedToName, dueDate, priority } = aiResult;

    if (!assignedToName) {
      return res.status(400).json({
        success: false,
        message: "Could not detect assigned user",
      });
    }
    if (!priority) {
      return res.status(400).json({
        success: false,
        message: "deadline is required for task scheduling",
      });
    }

    const normalizedName = assignedToName.toLowerCase().trim();

    // 🔍 Find userId using extracted name
    const assignedUser = await User.findOne({
      $or: [
        { name: new RegExp(`^${assignedToName}$`, "i") },
        { username: new RegExp(`^${assignedToName}$`, "i") },
        { email: { $regex: new RegExp(normalizedName, "i") } },
      ],
    });

    if (!assignedUser) {
      return res.status(404).json({
        success: false,
        message: `User '${normalizedName}' not found`,
      });
    }

    const task = await TaskschemaData.create({
      title,
      description: cleanMessage,
      assignedTo: assignedUser._id,
      dueDate,
      priority: priority || "NORMAL",
      status: "pending",
      workspaceId,
      createdBy: req.user?.id,
    });

    console.log("🔥 Assigned User Found:", assignedUser.name);
    console.log("🔥 AI Title:", title);
    console.log("🔥 AI DueDate:", dueDate);
    console.log("🔥 AI Priority:", priority);

    const socketId = getUserSocket(assignedUser._id.toString());

    console.log("🔥 Assigned User:", assignedUser.name);
    console.log("🔥 Socket ID:", socketId);

    if (socketId) {
      io.to(socketId).emit("task:new", {
        message: "New AI task assigned to you",
        task,
      });

      console.log("🔥 task:new emitted");
    }

    return res.status(201).json({
      success: true,
      aiTriggered: true,
      task,
    });
  } catch (err: any) {
    console.error("AI Task Error:", err);
    return res.status(500).json({
      success: false,
      message: "AI task creation failed",
      error: err.message,
    });
  }
};

// get the Task from the DB and display in the task panel
export const getMyTasks = async (req: Request, res: Response, next: NextFunction) => {
  try{
    if(!req.user)
    {
      return res.status(401).json({
        success: false,
        message:"Unauthorized"
      })
    }
    // fetch the tasks
    const tasks = await TaskschemaData.find({ assignedTo: req.user.id})
    .populate("createdBy", "name email").populate("assignedTo", "name email")
    .sort({ createdAt: -1});
    return res.json({
      success: true,
      tasks
    })
  }
  catch(err){
    console.error("Get my tasks error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to get tasks",
    });
  }
}

// Accept or Reject the task
export const UpdateTaskStatus = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { taskId } = req.params;
    const { status, reason } = req.body;

    const allowedStatuses = ["accepted", "rejected", "in-progress", "completed"];

    if (!allowedStatuses.includes(status)) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({
        success: false,
        message: "Invalid status value",
      });
    }

    const task = await TaskschemaData.findById(taskId).session(session);

    if (!task) {
      await session.abortTransaction();
      session.endSession();
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    if (task.assignedTo.toString() !== req.user?.id.toString()) {
      await session.abortTransaction();
      session.endSession();
      return res.status(403).json({
        success: false,
        message: "Not authorized",
      });
    }

    //  Prevent score abuse
    if (task.status === "completed") {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({
        success: false,
        message: "Task already completed",
      });
    }

    task.status = status;

    if (status === "rejected") {
      if (!reason || reason.trim() === "") {
        await session.abortTransaction();
        session.endSession();
        return res.status(400).json({
          success: false,
          message: "Rejection reason required",
        });
      }

      task.rejectionReason = {
        reason,
        rejectedAt: new Date(),
      };
    }

    await task.save({ session });

    const user = await User.findById(task.assignedTo).session(session);

    if (!user) {
      throw new Error("Assigned user not found");
    }

    // 🎯 Score Logic
    if (status === "completed") {
      const now = new Date();
      const deadline = new Date(task.dueDate);

      if (now <= deadline) {
        user.score += 10;
      } else {
        user.score += 3;
      }
    }

    if (status === "rejected") {
      if (reason.trim().length < 10) {
        user.score -= 5;
      }
    }

    user.score = Math.max(0, user.score);

    await user.save({ session });

    await session.commitTransaction();
    session.endSession();

    //  Emit after commit
    const creatorSocket = getUserSocket(task.createdBy.toString());
    if (creatorSocket) {
      io.to(creatorSocket).emit("task:updated", {
        message: `Task ${status}`,
        task,
      });
    }

    const assignedSocket = getUserSocket(task.assignedTo.toString());
    if (assignedSocket) {
      io.to(assignedSocket).emit("task:updated", {
        message: `Task ${status}`,
        task,
      });
    }

    return res.json({
      success: true,
      task,
      updatedScore: user.score,
    });

  } catch (err: any) {
    await session.abortTransaction();
    session.endSession();

    console.error("Update Task Status Error:", err);

    return res.status(500).json({
      success: false,
      message: "Failed to update task status",
    });
  }
};
