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

    // extract  the invited email and skill through the body
    const { members } = req.body;
    // members is an array of object with email and skill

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


    // Extract emails separately for nodemailer
    const emailList: string[] = members.map(
      (member: any) => member.email
    );

    // fetch all the email and store in the creted workpace schema with their payload data
    const invites = await Promise.all(
      members.map((member: any) =>
        InviteWorkSpace.create({
          email: member.email,
          workspace: workspaceId,
          invitedBy: req.user?.id,
          skills: member.skills || [],
        }),
      ),
    );

    if (!req.user || !req.user.name) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    await sendInviteEmails({
      to: emailList,
      workspaceName: workspace.workspaceName,
      inviterName: req.user?.name,
    });

    return res.status(201).json({ message: "Invitation Sent", invites });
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

export const AcceptInviteController = async (req: Request, res: Response) => {
  try {
    const { inviteId } = req.params;

    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const userId = req.user.id.toString();

    const invite = await InviteWorkSpace.findById(inviteId);
    if (!invite) {
      return res.status(404).json({ message: "Invite not found" });
    }

    if (invite.email !== req.user.email) {
      return res.status(403).json({ message: "Not allowed" });
    }

    if (invite.status !== "pending") {
      return res.status(400).json({ message: "Invite already handled" });
    }

    const workspace = await WorkSpace.findById(invite.workspace);
    if (!workspace) {
      return res.status(404).json({ message: "Workspace not found" });
    }

    // Add member
    if (!workspace.members.includes(req.user.id)) {
      workspace.members.push(req.user.id);
      await workspace.save();
    }

    invite.status = "success";
    await invite.save();

    const ownerId = workspace.owner.toString();

    const ownerSelfDM = await Conversation.findOne({
      workspaceId: workspace._id,
      type: "direct",
      members: [ownerId],
    });

    if (!ownerSelfDM) {
      await Conversation.create({
        workspaceId: workspace._id,
        type: "direct",
        members: [ownerId],
      });
    }

    // ===============================
    // 2️⃣ CREATE OWNER <-> INVITED DM
    // ===============================
    let dm = await Conversation.findOne({
      workspaceId: workspace._id,
      type: "direct",
      members: { $all: [ownerId, userId] },
    });

    if (!dm) {
      dm = await Conversation.create({
        workspaceId: workspace._id,
        type: "direct",
        members: [ownerId, userId],
      });
    }

    // Real-time update
    io.to(workspace._id.toString()).emit("dm-created", dm);

    res.status(200).json({
      message: "Invitation accepted",
      workspace,
      dm,
    });
  } catch (err) {
    console.error("Accept invite error:", err);
    res.status(500).json({ message: "Failed to accept invite" });
  }
};

// get the name of DM users  for workspace members
export const getWorkspaceDM = async (req: Request, res: Response) => {
  try {
    const { workspaceId } = req.params;
    const userId = req.user!.id.toString();

    const conversations = await Conversation.find({
      workspaceId,
      type: "direct",
      members: userId,
    }).populate("members", "name");

    const formatted = conversations.map((c) => {
      // SELF DM
      if (c.members.length === 1) {
        return {
          _id: c._id,
          name: "You",
        };
      }

      const otherUser = c.members.find((m: any) => m._id.toString() !== userId);

      return {
        _id: c._id,
        name: otherUser?.name || "",
      };
    });

    res.json({ conversation: formatted });
  } catch (err) {
    console.error("DM Load Error:", err);
    res.status(500).json({ message: "Failed to load DMs" });
  }
};
