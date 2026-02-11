import { Server, Socket } from "socket.io";
import Message from "../model/message";
import axios from "axios";

export const conversationSocket = (io: Server, socket: Socket) => {

  // 🏢 JOIN WORKSPACE
  socket.on("join-workspace", (workspaceId: string) => {
    socket.join(workspaceId);
    console.log("🏢 Joined workspace:", workspaceId);
  });

  // 💬 JOIN CHAT ROOM
  socket.on("join-conversation", (conversationId: string) => {
    socket.join(conversationId);
    console.log("💬 Joined conversation:", conversationId);
  });

  // 📩 SEND MESSAGE + 🤖 AI TASK + 🔔 SOCKET NOTIFY
  socket.on("send-message", async (data) => {
    const { conversationId, text, workspaceId } = data;
    const senderId = socket.data.userId;

    // Token from socket handshake (VERY IMPORTANT)
    const token = socket.handshake.auth?.token;

    console.log("\n📩 Incoming Message:", text);
    console.log("👤 Sender ID:", senderId);
    console.log("🏢 Workspace:", workspaceId);
    console.log("🔑 JWT:", token?.slice(0, 20), "...");

    if (!senderId) {
      console.log("❌ senderId missing — socketAuth failed");
      return;
    }

    if (!workspaceId) {
      console.log("❌ workspaceId missing from client payload");
      return;
    }

    try {
      // 💾 Save message
      const message = await Message.create({
        conversationId,
        sender: senderId,
        text,
      });

      const populatedMessage = await message.populate("sender", "name");

      // 📡 Broadcast message to room
      io.to(conversationId).emit("recieve-message", populatedMessage);

      console.log("📤 Message broadcasted");

      // 🤖 AI TASK TRIGGER
      if (text.startsWith("/")) {
        console.log("🤖 AI Trigger Detected");

        try {
          const aiRes = await axios.post(
            "http://localhost:5000/api/task/create",
            { message: text, workspaceId },
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
              timeout: 8000
            }
          );

          console.log("✅ AI Task Created:", aiRes.data?.task?.title || "OK");

        } catch (err: any) {
          console.error("❌ AI Task API Failed:", err?.response?.data || err.message);
        }
      }

    } catch (err: any) {
      console.error("❌ Message Save Failed:", err.message);
    }
  });
};
