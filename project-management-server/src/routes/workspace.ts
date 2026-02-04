import { Router } from "express";
import { workSpaceController } from "../controller/workspacecontroller";
import { verifyUser } from "../middleware";
import { AcceptInviteController, InviteWorkspaceController } from "../controller/workspaceInvitecontroller";
import { getMyInvites } from "../controller/workspaceInvitecontroller";
import { getWorkspaceData } from "../controller/workspacecontroller";
import { GetMyworkspaceList } from "../controller/workspacecontroller";
import { getWorkspaceDM } from "../controller/workspaceInvitecontroller";

const workspaceRouter = Router();

workspaceRouter.post("/create", verifyUser, workSpaceController);
workspaceRouter.get("/my-workspace", verifyUser,GetMyworkspaceList)
workspaceRouter.post("/:workspaceId/invite", verifyUser, InviteWorkspaceController );
workspaceRouter.get("/invites",verifyUser, getMyInvites);
workspaceRouter.post("/invites/:inviteId/accept",verifyUser, AcceptInviteController)
workspaceRouter.get("/client/:workspaceId", verifyUser,getWorkspaceData)
workspaceRouter.get("/conversation/:workspaceId", verifyUser,getWorkspaceDM)

export default workspaceRouter;