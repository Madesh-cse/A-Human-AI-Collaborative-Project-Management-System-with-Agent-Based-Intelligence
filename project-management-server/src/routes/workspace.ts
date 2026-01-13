import { Router } from "express";
import { workSpaceController } from "../controller/workspacecontroller";
import { verifyUser } from "../middleware";
import { InviteWorkspaceController } from "../controller/workspaceInvitecontroller";

const workspaceRouter = Router();

workspaceRouter.post("/create", verifyUser, workSpaceController);
workspaceRouter.post("/:workspaceId/invite", verifyUser, InviteWorkspaceController )

export default workspaceRouter;