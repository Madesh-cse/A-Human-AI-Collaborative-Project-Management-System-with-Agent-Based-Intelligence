import { Router } from "express";
import { verifyUser } from "../middleware";
import { createTaskFromMessage } from "../controller/taskcontroller";
import { UpdateTaskStatus } from "../controller/taskcontroller";
import { getMyTasks } from "../controller/taskcontroller";
import { getTaskStatusCount } from "../controller/taskcontroller";

const TaskRouter = Router();

TaskRouter.post("/create",verifyUser,createTaskFromMessage);
TaskRouter.get("/my-tasks", verifyUser, getMyTasks);
TaskRouter.patch("/:taskId/status", verifyUser,UpdateTaskStatus);
TaskRouter.get("/status-count/:workspaceId", verifyUser,getTaskStatusCount);


export default TaskRouter;