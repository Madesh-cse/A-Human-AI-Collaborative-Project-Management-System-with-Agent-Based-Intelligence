import { NextFunction, Request, Response } from "express";
import WorkSpace from "../model/workspace";
import InviteWorkSpace from "../model/workspaceinvite";
import { sendInviteEmails } from "../util/sendinviteEmails";
import Conversation from "../model/conversation";
import { io } from "../app";

// Invite the members to the workspace
export const InviteWorkspaceController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    // extract the workspaceId from the params
    // the params id is same as to the router
    const { workspaceId } = req.params;
    console.log("PARAMS:", req.params);

    // extract  the invited email through the body
    const { emails } = req.body;

    // if the requested user is not authenticated return the message
    if (!req.user) {
      return res.status(400).json({ message: "Unauthorized" });
    }
    // get the workspace id from the workspace schema
    const workspace = await WorkSpace.findById(workspaceId);
    console.log("workspaceId:", req.params.workspaceId);
    if (!workspace) {
      return res.status(404).json({ message: "Workspace not found" });
    }

    // only the owner or creater of the workspace can invite the other members through theire email
    if (workspace.owner.toString() !== req.user?.id.toString()) {
      return res.status(403).json({ message: "Not allowed" });
    }

    // fetch all the email and store in the creted workpace schema with their payload data
    const invite = await Promise.all(
      emails.map((email: string) =>
        InviteWorkSpace.create({
          email,
          workspace: workspaceId,
          invitedBy: req.user?.id,
        }),
      ),
    );

    if (!req.user || !req.user.name) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const inviterName = req.user.name;
    await sendInviteEmails({
      to: emails,
      workspaceName: workspace.workspaceName,
      inviterName,
    });

    return res.status(201).json({ message: "Invitation Sent", invite });
  } catch (err: any) {
    console.error("Invite error:", err);
    return res.status(500).json({ message: "Failed to invite members" });
  }
};

// GET MY INVITES
// Shows pending invites for logged-in user

export const getMyInvites = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  // get the user req and validate it
  try {
    if (!req.user) {
      // 401 => Unauthorized user
      return res.status(401).json({ message: "Unauthorized user" });
    }

    // Handle the status of the invite
    const invite = await InviteWorkSpace.find({
      email: req.user.email,
      status: "pending",
    }).populate("workspace", "workspaceName workspaceInitialName");
    res.status(200).json(invite);
  } catch (err: any) {
    console.error("Get invites error:", err);
    res.status(500).json({ message: "Failed to fetch invites" });
  }
};

// accept the invites

export const AcceptInviteController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    // we extract the invitation Id from the params data when the invite is send to the particular mail
    const { inviteId } = req.params;

    if (!req.user) {
      return res.status(401).json({ message: "Unathuroized" });
    }

    const userId = req.user.id.toString();
    const invite = await InviteWorkSpace.findById(inviteId);
    if (!invite) {
      return res.status(404).json({ message: "Invite not found" });
    }

    console.log("Invite ID:", inviteId);
    console.log("Invite Found:", invite);

    if (invite.email !== req.user.email) {
      return res.status(403).json({ message: "Not allowed" });
    }

    if (invite.status !== "pending") {
      return res.status(400).json({ message: "Invite already handled" });
    }

    // check the whether the workspace is valid for the request invite
    const workspace = await WorkSpace.findById(invite.workspace);
    if (!workspace) {
      return res.status(404).json({ message: "Workspace not found" });
    }

    if (!workspace.members.includes(req.user.id)) {
      workspace.members.push(req.user.id);
      await workspace.save();
    }

    // update the invite status
    invite.status = "success";
    await invite.save();

    // Automatically join default channels (if any)
    
    const conversations = [];

    // 🔥 CREATE DM WITH ALL EXISTING MEMBERS
    for (const member of workspace.members as any[]) {
      if (member._id.toString() === userId) continue;

      let dm = await Conversation.findOne({
        workspaceId: workspace._id,
        type: "direct",
        members: { $all: [member._id, userId] },
      });

      if (!dm) {
        dm = await Conversation.create({
          workspaceId: workspace._id,
          type: "direct",
          members: [member._id, req.user!.id],
          name: req.user!.name,
        });
      }

      conversations.push(dm);

      // socket update for both users
      io.to(member._id.toString()).emit("dm-created", dm);
      io.to(userId).emit("dm-created", dm);
    }

    // Workspace realtime update
    io.to(workspace._id.toString()).emit("workspace:member-joined", {
      userId: userId,
      name: req.user!.name,
    });

    res.status(200).json({
      message: "Invitation accepted",
      workspace,
      conversations,
    });
  } catch (err: any) {
    console.error("Accept invite error:", err);
    res.status(500).json({ message: "Failed to accept invite" });
  }
};
