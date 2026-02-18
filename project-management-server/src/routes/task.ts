import { Router } from "express";
import { verifyUser } from "../middleware";
import { createTaskFromMessage } from "../controller/taskcontroller";
import { UpdateTaskStatus } from "../controller/taskcontroller";

const TaskRouter = Router();

TaskRouter.post("/create",verifyUser,createTaskFromMessage);
TaskRouter.patch("/:taskId/status", verifyUser,UpdateTaskStatus)


export default TaskRouter;