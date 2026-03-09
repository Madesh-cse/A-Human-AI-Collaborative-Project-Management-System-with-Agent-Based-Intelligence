import { NextFunction, Request, Response } from "express";
import WorkSpace from "../model/workspace";
import Channel from "../model/channel";
import Conversation from "../model/conversation";
import User from "../model/user";
import axios from "axios";

export const workSpaceController = async(req:Request, res:Response, next:NextFunction)=>{

    try{
        // extract the user workspace detail in the req.body
        const {workspaceName, workspaceInitialName, workspaceLogo, connectedGitHub} = req.body;

        // if the user or client does not provide the workspace name and workspaceInitialName it response with  the status 400
        if(!workspaceName || !workspaceInitialName){
          return res.status(400).json({message:"Workspace name and initials are required"})
        }

        const user = await User.findById(req.user?.id).select("name");
        if(!user){
          return res.status(404).json({message:"User not Found"})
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

      // create a defaultchannel when the worspace is created
     const defaultChannel =  await Channel.create({
        name: workspace.workspaceName,
        workspaceId: workspace._id,
        createdBy: req.user?.id,
        isPrivate: false
      })

      console.log("Default channel created:", defaultChannel);

      // create a default direct message to the workspace
      const defaultDM = await Conversation.create({
        workspaceId: workspace._id,
        type:"direct",
        members:[req.user?.id],
        name:user.name,
        isDefault: true
      });

      console.log('default DM', defaultDM);

      // user choose to connect githb integration while creating the workspace and redirect URL to github auth Page
      let githubAuthURL = null;
      if(connectedGitHub){
        githubAuthURL = `http://localhost:5000/auth/github/rediirect?workspaceId=${workspace._id}`;
      }

      console.log("REQ.USER:", req.user);
      return res.status(201).json({
        success: true,
        workspace,
        // frontend will use this URL to redirect the user to github auth page
        githubAuthURL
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

// get the workspace members count in the workspace
export const getWorkspaceMembersCount = async(req: Request, res:Response, next: NextFunction)=>{
  try{
    const {workspaceId} = req.params;
    const workspace = await WorkSpace.findById(workspaceId).select("members workspaceName");
    if(!workspace){
      return res.status(404).json({message:"Workspace Not Found"})
    }
    // count the number of members in the workspace and return the count in the response
    const membersCount = workspace.members?.length || 0;
    res.status(200).json({
      workspaceName: workspace.workspaceName,
      membersCount
    });
  }
  catch(err:any){
    console.error("Get workspace members count error:", err);
    res.status(500).json({message:"Failed to fetch the workspace members count"})
  }
}

// GET GitHub repositories for the workspace
export const getGithubRepos =  async(req:Request, res:Response, next:NextFunction)=>{
  try{
    const {workspaceId} = req.params;
    const workspace = await WorkSpace.findById(workspaceId);
    if(!workspace){
      return res.status(404).json({message:"Workspace not found"});
    }
    const response = await axios.get("https://api.github.com/user/repos",{
      headers:{
        Authorization: `token ${workspace.github.accessToken}`
        
      }
    })
    return res.status(200).json(response.data);
  }
  catch(err:any){
    console.error("Error fetching GitHub repos:", err);
    return res.status(500).json({message:"Failed to fetch GitHub repositories"});
  }
}

// Save selected Github repos in the workspace document
export const LinkGithubRepos = async(req:Request, res:Response, next:NextFunction)=>{
  try{
    const {workspaceId} = req.params;
    const {repos} = req.body;
    if(!repos || !Array.isArray(repos)){
      return res.status(400).json({message:"Repos must be an array of repository details"});
    }
    const workspace = await WorkSpace.findByIdAndUpdate(workspaceId,{
      "github.repos": repos,
      "github.connected": true
    });
    if(!workspace){
      return res.status(404).json({message:"Workspace not found"});
    }
    return res.status(200).json({message:"GitHub repositories linked successfully"});
  }
  catch(err:any){
    console.error("Error linking GitHub repos:", err);
    return res.status(500).json({message:"Failed to link GitHub repositories"});
  }
}