import { config } from "dotenv";
config();

import cors from "cors";

import express from "express";
import path from "path";
import cookieParser from "cookie-parser"
import appRouter from "./routes";

const app = express();

app.use(cors({
  origin:"http://localhost:5173",
  credentials: true
}))

app.use(express.json());
app.use(cookieParser())

app.use("/api", appRouter);
app.use(
  "/uploads",
  express.static(path.join(__dirname, "..", "uploads"))
);

export default app;
