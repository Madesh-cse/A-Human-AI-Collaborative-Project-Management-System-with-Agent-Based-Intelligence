import { NextFunction, Request, Response } from "express";
import { io } from "../app";
import TaskschemaData from "../model/task";
import { getUserSocket } from "../socket/onlineusers";
import { runTaskGraph } from "../ai/task.graph";
import User from "../model/user";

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
    if(!priority){
      return res.status(400).json({
        success:false,
        message:"deadline is required for task scheduling"
      })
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

// Accept or Reject the task
export const UpdateTaskStatus = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { taskId } = req.params;
    const { status, reason } = req.body;

    if (
      !["accepted", "rejected", "in-progress", "completed"].includes(status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid status value",
      });
    }

    const task = await TaskschemaData.findById(taskId);
    if (!task) {
      return res.status(404).json({ message: "Task is not found" });
    }

    console.log("Assigned:", task.assignedTo.toString());
    console.log("Current:", req.user?.id);

    // only the assigned user can update the task
    if (task.assignedTo.toString() !== req.user?.id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }
    task.status = status;

    // If the task get rejected the reason has to be get the client or user
    if (status === "rejected") {
      if(!reason || reason.trim()===""){
        return res.status(400).json({
          success: false,
          message:"Rejection reason required"
        })
      }
      task.rejectionReason = {
        reason: reason || "No Reason Found",
        rejectedAt: new Date(),
      };
    }
    await task.save();

    console.log(" Task status updated:", task.title, status);

    // notify the creator
    const creatorSocket = getUserSocket(task.createdBy.toString());
    if (creatorSocket) {
      io.to(creatorSocket).emit("task:updated", {
        message: `Task ${status}`,
        task,
      });
    }
    // notify assigned user ALSO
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
    });
  } catch (err: any) {
    console.error("Update Task Status Error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to update task status",
    });
  }
};
