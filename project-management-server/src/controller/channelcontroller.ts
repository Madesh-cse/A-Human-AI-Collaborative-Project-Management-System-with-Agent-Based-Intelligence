import { NextFunction, Request, Response } from "express";;
import Channel from "../model/channel";


// created a channel workspace 
export const createChannel = async(req:Request, res: Response)=>{
  // extreact the name and workspaceId
  try{
    const {name, workspaceId} = req.body;

    if(!name || !workspaceId){
      return res.status(400).json({
        message:"Channel name and workspace id is required"
      })
    }
    if(!req.user?.id){
      return res.status(401).json({message:"Unauthorized"});
    }

    // find the exisiting channel
    const exisitingChannel = await Channel.findOne({
      name,
      workspaceId
    });
    if(exisitingChannel){
      return res.status(409).json({
        message:"channel already created in the workspace"
      })
    }
    const channel = await Channel.create({
      name,
      workspaceId,
      createdBy: req.user.id
    });

    return res.status(201).json({
      success: true,
      channel
    })
    
  }
  catch(err:any){
     console.error("Create channel error:", err);
    return res.status(500).json({
      message: "Failed to create channel",
    });
  }
}

// get the channel data
export const getChannelsByWorkspace = async (
  req: Request,
  res: Response
) => {
  try {
    const { workspaceId } = req.params;

    if (!workspaceId) {
      return res.status(400).json({
        message: "Workspace ID is required",
      });
    }

    // fetch all channels for this workspace
    const channels = await Channel.find({ workspaceId })
      .select("_id name isPrivate createdAt")
      .sort({ createdAt: 1 }); // default channel first

    return res.status(200).json({
      success: true,
      channels,
    });
  } catch (error) {
    console.error("Get channels error:", error);
    return res.status(500).json({
      message: "Failed to fetch channels",
    });
  }
};