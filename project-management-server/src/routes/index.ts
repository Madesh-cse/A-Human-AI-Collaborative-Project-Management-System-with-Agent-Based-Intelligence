import Router from "express";
import UserRouter from "./user";

const appRouter = Router();

appRouter.use("/user", UserRouter);

export default appRouter;