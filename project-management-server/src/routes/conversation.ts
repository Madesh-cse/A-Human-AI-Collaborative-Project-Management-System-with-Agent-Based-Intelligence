import { Router } from "express";
import { verifyUser } from "../middleware";
import { GetConversationController } from "../controller/conversation";
import { GetConversationByIdController } from "../controller/conversation";

const ConversationRouter = Router();

ConversationRouter.get("/workspace/:workspaceId", verifyUser, GetConversationController);

ConversationRouter.get("/:conversationId", verifyUser, GetConversationByIdController)

export default ConversationRouter;