import Router from "express";
import UserRouter from "./user";
import workspaceRouter from "./workspace";
import ChannelControlRouter from "./channel";
import ConversationRouter from "./conversation";
import MessageRouter from "./message";

const appRouter = Router();

appRouter.use("/user", UserRouter);
appRouter.use("/workspace", workspaceRouter);
appRouter.use("/channel", ChannelControlRouter);
appRouter.use("/conversation", ConversationRouter);
appRouter.use("/message", MessageRouter)

export default appRouter;