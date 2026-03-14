import { NextFunction, Request, Response } from "express";
import { io } from "../app";
import TaskschemaData from "../model/task";
import { getUserSocket } from "../socket/onlineusers";
import { runTaskGraph } from "../ai/task.graph";
import User from "../model/user";
import mongoose from "mongoose";
import WorkSpace from "../model/workspace";
import InviteWorkSpace from "../model/workspaceinvite";
import axios from "axios";

function escapeRegex(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function normalizeName(name: string) {
  return name.replace(/^@/, "").trim().toLowerCase();
}

// create a Task
export const createTaskFromMessage = async (req: Request, res: Response) => {
  try {
    const { message, workspaceId } = req.body;

    if (!message.startsWith("/")) {
      return res.status(200).json({
        success: true,
        aiTriggered: false,
        message: "Normal chat message",
      });
    }

    const workspace =
      await WorkSpace.findById(workspaceId).select("owner members");

    if (!workspace) {
      return res.status(404).json({
        message: "Workspace Not Found",
      });
    }

    if (workspace.owner.toString() !== req.user?.id.toString()) {
      return res.status(403).json({
        message: "Only workspace owner can create task using AI",
      });
    }

    const cleanMessage = message.slice(1);

    const aiResult = await runTaskGraph(cleanMessage);

    console.log("🧠 AI RESULT:", aiResult);

    const { title, dueDate, requiredSkill, priority, complexity } = aiResult;

    if (!title) {
      return res.status(400).json({
        success: false,
        message: "Task title not detected",
      });
    }

    if (!dueDate) {
      return res.status(400).json({
        success: false,
        message: "Task deadline not detected",
      });
    }

    if (!requiredSkill) {
      return res.status(400).json({
        success: false,
        message: "AI could not detect required skill",
      });
    }
    // Predictive Model the task has to post to the Python server for  a deadLine is feasible or not
    let predictiveDays = 0;
    try{
      const prediction = await axios.post("http://localhost:8000/predict",{
        priority: priority,
        complexity: complexity,
        developer_experience: 5
      })
      predictiveDays = prediction.data.prediction.predicted_days;
      console.log("🧠 PREDICTION RESULT:", prediction.data);

    }
    catch(err){
      console.error("Prediction API error:", err);
      predictiveDays = 3 // default to 3 days 
    }
    // We getting all the possible members with matching skill and perfroming score
    const member = await InviteWorkSpace.find({
      workspace: workspaceId,
      skills: { $regex: new RegExp(`^${requiredSkill}$`, "i") },
      status: "success",
    });

    console.log("MEMBER FOUND:", member);

    if (!member.length) {
      return res.status(404).json({
        success: false,
        message: `No workspace member found with skill: ${requiredSkill}`,
      });
    }

    // calculate the Manager assigned Deadline
    const today = new Date();
    const deadline = new Date(dueDate);
    const managerDays = Math.ceil(deadline.getTime() - today.getTime()) / (1000 * 3600 * 24);
    console.log("📅 Manager Assigned Deadline (days):", managerDays);

    let feasibility = "feasible";
    let suggestedDate = managerDays;

    if(predictiveDays > managerDays){
      feasibility = "not feasible";
      suggestedDate = predictiveDays;
    }

    // Member Ranking Algorithm
    let bestMember: any = null;
    let bestScore = -Infinity;

    // loop through all the members and calculate score based on their skills and past performance;
    for (const members of member) {
      const user = await User.findOne({ email: members.email });
      if (!user) {
        continue;
      }
      const performanceScore = user.score ?? 100;
      const workLoad = await TaskschemaData.countDocuments({
        assignedTo: user._id,
        status: { $ne: "completed" },
      });
      // Ranking formula
      const finalScore = performanceScore - workLoad * 5;
      if (finalScore > bestScore) {
        bestScore = finalScore;
        bestMember = {
          user,
          performanceScore: Number(performanceScore),
          workLoad,
        };
      }

      console.log(performanceScore);
    }
    if (!bestMember) {
      return res.status(404).json({
        success: false,
        message: `No suitable member found for task allocation`,
      });
    }

    const task = await TaskschemaData.create({
      title,
      assignedTo: bestMember.user._id,
      dueDate,
      priority: priority.toUpperCase(),
      status: "pending",
      workspaceId,
      createdBy: req.user?.id,
    });

    console.log("🔥 AI Title:", title);
    console.log("🔥 AI Skill:", requiredSkill);
    console.log("🔥 Assigned Member:", bestMember.user._id);

    const socketId = getUserSocket(bestMember.user._id.toString());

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
      aiResult: {
        skillDetected: requiredSkill,
        bestMember: bestMember.user.name,
        performanceScore: bestMember.performanceScore,
        currentTaskLoad: bestMember.workLoad,
      },
      predictions:{
        predictiveDays,
        managerDeadline: managerDays,
        feasibility,
        suggestedDate
      },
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
export const getMyTasks = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const tasks = await TaskschemaData.find({
      assignedTo: req.user.id,
    })
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    return res.json({
      success: true,
      tasks,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Failed to get tasks",
    });
  }
};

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

    const allowedStatuses = [
      "accepted",
      "rejected",
      "in-progress",
      "completed",
    ];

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

// Get the Task status count from the DB
export const getTaskStatusCount = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { workspaceId } = req.params;

    if (!workspaceId) {
      return res.status(400).json({
        success: false,
        message: "workspaceId is required",
      });
    }
    // count the in-progress tasks assigned to the user
    const activeTasks = await TaskschemaData.countDocuments({
      workspaceId,
      status: "in-progress",
    });
    // count the completed tasks asssigend to the user
    const completedTasks = await TaskschemaData.countDocuments({
      workspaceId,
      status: "completed",
    });
    // cout the pending tasks assigned to the user
    const pendingTasks = await TaskschemaData.countDocuments({
      workspaceId,
      status: "pending",
    });

    return res.json({
      success: true,
      status: {
        activeTask: activeTasks,
        completedTask: completedTasks,
        pendingTask: pendingTasks,
      },
    });
  } catch (err: any) {
    console.error("Get Task Status Count Error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to get task status count",
    });
  }
};

// Get the task status of complete and in-progress task status from the Db
export const GetTaskStatusLink = async(req:Request, res:Response)=>{

  try{
    const {workspaceId} = req.params;

    if(!workspaceId){
        return res.status(404).json({
        message:"WorkspaceId is Not Found"
      } )
    }
    const tasks = await TaskschemaData.find({
      status: { $in : ["complete","in-progress"]},
   })
    return res.status(200).json({
     success:"true",
     tasks: tasks
    } )
  }
  catch(err:any){
    console.log(err);
    return res.status(500).json({
      success: "false",
      messsgae:"Task is not found based on status complete and in-progress"
    })
  }
}

// Get the Task from the workspaceId
export const getTasksByWorkspace = async (req: Request, res: Response) => {
  try {
    const { workspaceId } = req.params;

    if (!workspaceId) {
      return res.status(400).json({
        success: false,
        message: "Workspace ID is required",
      });
    }

    const tasks = await TaskschemaData.find({ workspaceId })
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email");

    return res.status(200).json({
      success: true,
      count: tasks.length,
      tasks,
    });
  } catch (err: any) {
    console.error(err);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch tasks for workspace",
    });
  }
};

