import { NextFunction, Request, Response } from "express";
import { io } from "../app";
import TaskschemaData from "../model/task";
import { getUserSocket } from "../socket/onlineusers";
import { runTaskGraph } from "../ai/task.graph";
import User from "../model/user";

export const createTaskFromMessage = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { message, workspaceId } = req.body;

    // 🔹 Only trigger AI if message starts with /
    if (!message.startsWith("/")) {
      return res.status(200).json({
        success: true,
        aiTriggered: false,
        message: "Normal chat message",
      });
    }

    const cleanMessage = message.slice(1);

    // 🧠 Run AI Graph
    const aiResult = await runTaskGraph(cleanMessage);

    const { title, assignedToName, dueDate } = aiResult;

    if (!assignedToName) {
      return res.status(400).json({
        success: false,
        message: "Could not detect assigned user",
      });
    }

    // 🔍 Find userId using extracted name
    const assignedUser = await User.findOne({
      name: new RegExp(`^${assignedToName}$`, "i"),
    });

    if (!assignedUser) {
      return res.status(404).json({
        success: false,
        message: `User '${assignedToName}' not found`,
      });
    }

    // 💾 Create task in DB
    const task = await TaskschemaData.create({
      title,
      description: cleanMessage,
      assignedTo: assignedUser._id,
      dueDate,
      workspaceId,
      createdBy: req.user?.id,
    });

    // 🔔 Socket notification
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
