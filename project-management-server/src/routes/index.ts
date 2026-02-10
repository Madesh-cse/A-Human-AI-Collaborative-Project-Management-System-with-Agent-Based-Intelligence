import Router from "express";
import UserRouter from "./user";
import workspaceRouter from "./workspace";
import ChannelControlRouter from "./channel";
import ConversationRouter from "./conversation";
import MessageRouter from "./message";
import GitHubAuthrouter from "./gitauth";
import TaskRouter from "./task";

const appRouter = Router();

appRouter.use("/user", UserRouter);
appRouter.use("/workspace", workspaceRouter);
appRouter.use("/channel", ChannelControlRouter);
appRouter.use("/conversation", ConversationRouter);
appRouter.use("/message", MessageRouter);
appRouter.use("/github", GitHubAuthrouter);
appRouter.use("/task",TaskRouter);

export default appRouter;