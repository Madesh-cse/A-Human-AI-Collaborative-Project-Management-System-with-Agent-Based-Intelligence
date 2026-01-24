import { NextFunction, Request, Response } from "express";
import WorkSpace from "../model/workspace";
import Channel from "../model/channel";

export const workSpaceController = async(req:Request, res:Response, next:NextFunction)=>{

    try{
        // extract the user workspace detail in the req.body
        const {workspaceName, workspaceInitialName, workspaceLogo} = req.body;

        // if the user or client does not provide the workspace name and workspaceInitialName it response with  the status 400
        if(!workspaceName || !workspaceInitialName){
          return res.status(400).json({message:"Workspace name and initials are required"})
        }

       // let create a workspace in the db 
       const workspace = await WorkSpace.create({
        workspaceName,
        workspaceInitialName,
        owner: req.user?.id,
        // store the memebers of user id join in the workspace
        members:[req.user?.id],
        workspaceLogo: workspaceLogo || ""
      })

     const defaultChannel =  await Channel.create({
        name: workspace.workspaceName,
        workspaceId: workspace._id,
        createdBy: req.user?.id,
        isPrivate: false
      })

      console.log("Default channel created:", defaultChannel);

      console.log("REQ.USER:", req.user);
      return res.status(201).json({
        sucess: true,
        workspace
      })
    }
    catch(err:any){
      console.error("Create workspace error:", err);
      return res.status(500).json({
        message: "Failed to create workspace",
      });
    }
}


// Get the workspace Details of user to show in the boarding page
export const GetMyworkspaceList = async(req:Request, res:Response, next:NextFunction)=>{
  try{
    const userId = req.user?.id;
    const workspaces = await WorkSpace.find({
      members: userId
    }).select("_id workspaceName workspaceInitialName workspaceLogo");

      return res.status(200).json({
      success: true,
      workspaces
    });
  }
  catch(err:any){
      return res.status(500).json({
      message: "Failed to fetch workspaces"
    });
  }
}

// get the workspace name and initialName

export const getWorkspaceData = async(req:Request, res:Response, next:NextFunction)=>{
  try{
    const { workspaceId } = req.params;
     console.log("🔥 HIT getWorkspaceData route");
     console.log("WorkspaceId:", req.params.workspaceId);
    const workspace = await WorkSpace.findById(workspaceId).select("workspaceName workspaceInitialName");
    if(!workspace){
      return res.status(404).json({message:"Workspace Not Found"})
    }
    res.status(200).json(workspace)
  }
  catch(err:any){
    console.error("Get workspace error:", err);
    res.status(500).json({ message: "Failed to fetch workspace" });
  }
}
