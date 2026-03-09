import { Router } from "express";
import { workSpaceController } from "../controller/workspacecontroller";
import { verifyUser } from "../middleware";
import { AcceptInviteController, InviteWorkspaceController } from "../controller/workspaceInvitecontroller";
import { getMyInvites } from "../controller/workspaceInvitecontroller";
import { getWorkspaceData } from "../controller/workspacecontroller";
import { GetMyworkspaceList } from "../controller/workspacecontroller";
import { getWorkspaceMembersCount } from "../controller/workspacecontroller";
import { getWorkspaceDM } from "../controller/workspaceInvitecontroller";
import { getGithubRepos } from "../controller/workspacecontroller";
import { LinkGithubRepos } from "../controller/workspacecontroller";

const workspaceRouter = Router();

// create a workspace
workspaceRouter.post("/create", verifyUser, workSpaceController);
workspaceRouter.get("/my-workspace", verifyUser,GetMyworkspaceList)
workspaceRouter.post("/:workspaceId/invite", verifyUser, InviteWorkspaceController );
// get the workspace invites for the user
workspaceRouter.get("/invites",verifyUser, getMyInvites);
workspaceRouter.post("/invites/:inviteId/accept",verifyUser, AcceptInviteController)
workspaceRouter.get("/client/:workspaceId", verifyUser,getWorkspaceData);
// get the workspace DM 
workspaceRouter.get("/conversation/:workspaceId", verifyUser,getWorkspaceDM);
//get the member of the workspace from the DB
workspaceRouter.get("/:workspaceId/members/count", verifyUser, getWorkspaceMembersCount);
workspaceRouter.get("/:workspaceId/github/repos", verifyUser, getGithubRepos);
workspaceRouter.post("/:workspaceId/github/link", verifyUser, LinkGithubRepos);
export default workspaceRouter;