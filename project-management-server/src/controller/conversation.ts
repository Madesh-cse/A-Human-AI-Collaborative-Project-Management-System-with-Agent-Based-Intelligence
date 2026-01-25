import { NextFunction, Request, Response } from "express";
import Conversation from "../model/conversation";
import mongoose from "mongoose";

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