import { Server, Socket } from "socket.io";
import Message from "../model/message";
import { extractProblemAndComponent } from "../util/extractProblems";
import WorkSpace from "../model/workspace";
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
    const token = socket.handshake.auth?.token;

    if (!senderId || !workspaceId) return;

    try {
      // 💾 Save message
      const message = await Message.create({
        conversationId,
        sender: senderId,
        text,
      });

      const populatedMessage = await message.populate("sender", "name");

      // 📡 Broadcast immediately (NON BLOCKING)
      io.to(conversationId).emit("recieve-message", populatedMessage);

      // Extract the component name and problems
      const { component, problem } = extractProblemAndComponent(text);

      let repoOwner = null;
      let repoName = null;
      let githubToken = null;

      // get the repo detials
      const workspace = await WorkSpace.findById(workspaceId);
      if(!workspace?.github?.connected || !workspace.github?.repos.length){
        console.log("⚠ GitHub not connected or repo missing");
      }
      else{
        const repo = workspace.github.repos[0];
        [repoOwner,repoName] = repo.fullName.split("/");
        githubToken = workspace.github.accessToken;
      }
      // AI trigger suggestion: we sending a data to the AI service for Slient AI
      axios.post("http://localhost:8001/silent-ai",{
        message: text,
        component,
        problem,
        repoOwner,
        repoName,
        githubToken


      }).then(async(aires)=>{
        const aiReply = aires.data.reply;
        const stackoverflow = aires.data.stackoverflow;
        const github = aires.data.github;

        if(!aiReply){
          return
        }

        // Save the AI response as a message in the database
        const aiMessageDB = await Message.create({
          conversationId,
          text: aiReply,
          senderName: "AI-Assistant",
          isAI: true,
          github: github || null,
          stackoverflow: stackoverflow || null
        })

        console.log("AI Response",aires.data );
        // If Ai has a reply we will send a data to a  client
        const aiMessage = {
          ...aiMessageDB.toObject(),
          sender:{
            id:"ai-bot",
            name: "AI-Assistant"
          }
        };
        // Broadcast the AI response to the conversation room
        io.to(conversationId).emit("recieve-message", aiMessage);
        console.log("🤖 AI Reply Sent:", aiReply);
      })
      .catch((err)=>{
        console.error("❌ Slient AI Service Failed:", err?.response?.data || err.message);
      })

      // 🤖 AI Trigger (Async - Non blocking)
      if (text.startsWith("/")) {
        console.log("🤖 AI Trigger Detected");

        axios
          .post(
            "http://localhost:5000/api/task/create",
            { message: text, workspaceId },
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
              timeout: 8000,
            },
          )
          .then((aiRes) => {
            console.log("✅ AI Task Created:", aiRes.data?.task?.title);
          })
          .catch((err) => {
            console.error(
              "❌ AI Task API Failed:",
              err?.response?.data || err.message,
            );
          });
      }
    } catch (err: any) {
      console.error("❌ Message Save Failed:", err.message);
    }
  });
};
