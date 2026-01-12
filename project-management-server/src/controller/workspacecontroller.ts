import { NextFunction, Request, Response } from "express";
import WorkSpace from "../model/workspace";

export const workSpaceController = async(req:Request, res:Response, next:NextFunction)=>{

    try{
        // extract the user workspace detail in the req.body
        const {workspaceName, workspaceInitialName, workspaceLogo} = req.body;

        if(!workspaceName || !workspaceInitialName){
          return res.status(400).json({message:"Workspace name and initials are required"})
        }

       // let create a workspace in the db 
       const workspace = await WorkSpace.create({
        workspaceName,
        workspaceInitialName,
        owner: req.user?.id,
        members:[req.user?.id],
        workspaceLogo: workspaceLogo || ""
      })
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