import { Router } from "express";
import { workSpaceController } from "../controller/workspacecontroller";
import { verifyUser } from "../middleware";
import { InviteWorkspaceController } from "../controller/workspaceInvitecontroller";
import { getMyInvites } from "../controller/workspaceInvitecontroller";

const workspaceRouter = Router();

workspaceRouter.post("/create", verifyUser, workSpaceController);
workspaceRouter.post("/:workspaceId/invite", verifyUser, InviteWorkspaceController );
workspaceRouter.get("/invites",verifyUser, getMyInvites)


export default workspaceRouter;