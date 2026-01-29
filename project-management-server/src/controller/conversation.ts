import { NextFunction, Request, Response } from "express";
import Conversation from "../model/conversation";
import mongoose from "mongoose";

// get the conversation to the Workspace 
export const GetConversationController = async(req:Request,res:Response,next:NextFunction)=>{
    try{
        const {workspaceId} = req.params;
        const userId = req.user?.id
        const conversation = await Conversation.find({
            workspaceId:new mongoose.Types.ObjectId(workspaceId),
            members: new mongoose.Types.ObjectId(userId),
            type: "direct"
        }).select("_id name isDefault");

        console.log("FOUND CONVERSATIONS:", conversation);

        res.status(200).json({conversation})
    }
    catch(err:any){
       res.status(500).json({ message: "Failed to load direct messages" });  
    }
}

// get the payload data from the conversaton schema for futher used to the client
export const GetConversationByIdController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
      try {
    const { conversationId } = req.params;
    const userId = req.user?.id

    const conversation = await Conversation.findOne({
      _id: new mongoose.Types.ObjectId(conversationId),
      members: { $in: [new mongoose.Types.ObjectId(userId)] }
    });

    if (!conversation) {
      return res.status(404).json({
        message: "Conversation not found"
      });
    }

    res.status(200).json({
      _id: conversation._id,
      name: conversation.name,
      type: conversation.type,
      isDefault: conversation.isDefault
    });

  } catch (error) {
    console.error("Get conversation error:", error);
    res.status(500).json({
      message: "Failed to fetch conversation"
    });
  }
};