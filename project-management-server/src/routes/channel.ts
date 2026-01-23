import { Router } from "express";
import { createChannel } from "../controller/channelcontroller";
import { getChannelsByWorkspace } from "../controller/channelcontroller";
import { verifyUser } from "../middleware";

const ChannelControlRouter = Router();

// create a channel
ChannelControlRouter.post("/create", verifyUser, createChannel);
ChannelControlRouter.get("/workspace/:workspaceId", verifyUser, getChannelsByWorkspace )

export default ChannelControlRouter