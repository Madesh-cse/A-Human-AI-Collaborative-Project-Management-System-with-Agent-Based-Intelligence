import { NextFunction, Request, Response } from "express";
import WorkSpace from "../model/workspace";
import InviteWorkSpace from "../model/workspaceinvite";

export const InviteWorkspaceController = async(req:Request, res:Response, next:NextFunction)=>{
    try{
        // extract the workspaceId from the params
        // the params id is same as to the router 
        const {workspaceId} = req.params;
        // extract  the invited email through the body
        const {emails} = req.body;

        // if the requested user is not authenticated return the message
        if(!req.user){
           return res.status(400).json({message:"Unauthorized"})
        }
        // get the workspace id from the workspace schema 
        const workspace = await WorkSpace.findById(workspaceId);
        console.log("workspaceId:", req.params.workspaceId);
        if(!workspaceId){
            return res.status(404).json({message:"Workspace not found"})
        }

        // only the owner or creater of the workspace can invite the other members through theire email
        if(workspace.owner.toString() !== req.user?.id.toString()){
            return res.status(403).json({message:"Not allowed"})
        }

        // fetch all the email and store in the creted workpace schema with their payload data
        const invite = await Promise.all(emails.map((email:string)=>InviteWorkSpace.create({
            email,
            workspace: workspaceId,
            invitedBy:req.user?.id,
        })))

        return res.status(201).json({message:"Invitation Sent", invite})

    }
    catch(err:any){
        console.error("Invite error:", err);
        return res.status(500).json({ message: "Failed to invite members" });
    }
    
}

// GET MY INVITES
// Shows pending invites for logged-in user

export const getMyInvites = async(req:Request, res:Response, next:NextFunction)=>{

    // get the user req and validate it
    try{
        if(!req.user){
            // 401 => Unauthorized user
            return res.status(401).json({message:"Unauthorized user"})
        }

        // Handle the status of the invite
        const invite = await InviteWorkSpace.find({
            email: req.user.email,
            status:"pending",
        }).populate("workspace")
        res.status(200).json(invite)
    }
    catch(err:any){
        console.error("Get invites error:", err);
        res.status(500).json({ message: "Failed to fetch invites" });
    }
}