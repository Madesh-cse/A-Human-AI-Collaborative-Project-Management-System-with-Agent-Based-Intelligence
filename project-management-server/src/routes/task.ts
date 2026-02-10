import { Router } from "express";
import { verifyUser } from "../middleware";
import { createTaskFromMessage } from "../controller/taskcontroller";

const TaskRouter = Router();

TaskRouter.post("/create",verifyUser,createTaskFromMessage);


export default TaskRouter;