import { Router } from "express";
import { workSpaceController } from "../controller/workspacecontroller";
import { verifyUser } from "../middleware";

const workspaceRouter = Router();

workspaceRouter.post("/create", verifyUser, workSpaceController);

export default workspaceRouter;