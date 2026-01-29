import { Router } from "express";
import { verifyUser } from "../middleware";
import { sendMessageController } from "../controller/messagecontroller";
import { getMessagesController } from "../controller/messagecontroller";

const MessageRouter = Router();

MessageRouter.post("/", verifyUser, sendMessageController);
MessageRouter.get("/:conversationId", verifyUser, getMessagesController);

export default MessageRouter;
