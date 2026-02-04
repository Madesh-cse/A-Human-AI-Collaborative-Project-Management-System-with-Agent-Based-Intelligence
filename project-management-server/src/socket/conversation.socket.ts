import { Server, Socket } from "socket.io";
import Message from "../model/message";

export const conversationSocket = (io: Server, socket: Socket) => {
  socket.on("join-workspace", (workspaceId: string) => {
    socket.join(workspaceId);
    console.log("Joined workspace:", workspaceId);
  });

  socket.on("join-conversation", (conversationId: string) => {
    socket.join(conversationId);
    console.log("Join chat", conversationId);
  });

  socket.on("send-message", async (data) => {
    const { conversationId, text } = data;
    const senderId = socket.data.userId;
    console.log("Sender:", socket.data.userId);

    if (!senderId) {
      return;
    }
    const message = await Message.create({
      conversationId,
      sender: senderId,
      text,
    });

    const populatemessage = await message.populate("sender", "name");
    io.to(conversationId).emit("recieve-message", populatemessage);
  });
};
