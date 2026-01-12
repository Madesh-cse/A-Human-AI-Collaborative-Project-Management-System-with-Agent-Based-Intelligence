import Router from "express";
import UserRouter from "./user";
import workspaceRouter from "./workspace";

const appRouter = Router();

appRouter.use("/user", UserRouter);
appRouter.use("/workspace", workspaceRouter)

export default appRouter;