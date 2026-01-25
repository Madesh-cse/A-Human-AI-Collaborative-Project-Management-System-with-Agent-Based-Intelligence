import { Router } from "express";
import { verifyUser } from "../middleware";
import { GetConversationController } from "../controller/conversation";

const ConversationRouter = Router();

ConversationRouter.get("/workspace/:workspaceId", verifyUser, GetConversationController);

export default ConversationRouter;