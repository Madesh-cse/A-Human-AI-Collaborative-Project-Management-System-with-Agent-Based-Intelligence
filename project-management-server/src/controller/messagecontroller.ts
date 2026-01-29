import { NextFunction, Request, Response } from "express";
import Message from "../model/message";

export const sendMessageController = async(req: Request, res: Response, next: NextFunction)=>{
    try{
        const {conversationId, text} = req.body;

        const message = await Message.create({
            conversationId,
            sender: req.user?.id,
            text
        });

        res.status(201).json({message})
    }
    catch(err:any){
        res.status(500).json({message: "Failed to send a message"})
    }
}

export const getMessagesController = async (req: Request, res: Response) => {
  try {
    const { conversationId } = req.params;

    const messages = await Message.find({ conversationId })
      .populate("sender", "name email")
      .sort({ createdAt: 1 });

    res.status(200).json({ messages });

  } catch (err) {
    res.status(500).json({ message: "Failed to load messages" });
  }
};