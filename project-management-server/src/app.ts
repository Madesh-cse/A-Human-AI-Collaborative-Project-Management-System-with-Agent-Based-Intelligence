import { config } from "dotenv";
config();

import cors from "cors";
import express from "express";
import http from "http"
import { Server } from "socket.io";
import path from "path";
import cookieParser from "cookie-parser"
import appRouter from "./routes";
import { conversationSocket } from "./socket/conversation.socket";
import { socketAuth } from "./socketmiddlware";

const app = express();

app.use(cors({
  origin:"http://localhost:5173",
  credentials: true
}))

app.use(express.json());
app.use(cookieParser());


app.use("/api", appRouter);
app.use(
  "/uploads",
  express.static(path.join(__dirname, "..", "uploads"))
);

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST"]
  }
})

io.use(socketAuth);
app.set("io", io);

io.on("connection", (socket)=>{
  console.log("socket connect", socket.id)

  conversationSocket(io, socket)

  socket.on("disconnected",()=>{
    console.log("socket disconnect", socket.id)
  })
})

server.listen(5000, () => {
  console.log("🚀 Server running on port 5000");
});


export {io};

export default app;
