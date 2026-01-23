import Router from "express";
import UserRouter from "./user";
import workspaceRouter from "./workspace";
import ChannelControlRouter from "./channel";

const appRouter = Router();

appRouter.use("/user", UserRouter);
appRouter.use("/workspace", workspaceRouter);
appRouter.use("/channel", ChannelControlRouter)

export default appRouter;