import { Router } from "express";
import { verifyUser } from "../middleware";
import { createTaskFromMessage } from "../controller/taskcontroller";
import { UpdateTaskStatus } from "../controller/taskcontroller";
import { getMyTasks } from "../controller/taskcontroller";
import { getTaskStatusCount } from "../controller/taskcontroller";
import { GetTaskStatusLink } from "../controller/taskcontroller";
import { getTasksByWorkspace } from "../controller/taskcontroller";

const TaskRouter = Router();

TaskRouter.post("/create",verifyUser,createTaskFromMessage);
TaskRouter.get("/my-tasks", verifyUser, getMyTasks);
TaskRouter.patch("/:taskId/status", verifyUser,UpdateTaskStatus);
TaskRouter.get("/status-count/:workspaceId", verifyUser,getTaskStatusCount);
TaskRouter.get("/filteredStatus/:workspaceId", verifyUser, GetTaskStatusLink);
TaskRouter.get("/assigendTask/:workspaceId", verifyUser, getTasksByWorkspace)



export default TaskRouter;