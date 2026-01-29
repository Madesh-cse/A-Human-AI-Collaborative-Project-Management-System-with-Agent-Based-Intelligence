import { Socket } from "socket.io";
import jwt from "jsonwebtoken";

export const socketAuth = (socket: Socket, next: (err?: any) => void) => {
  try {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error("No token provided"));

    const secret = process.env.JWT_SECRET;
    if (!secret) return next(new Error("JWT_SECRET not defined")); // handle missing env

    const decoded: any = jwt.verify(token, secret); // now TypeScript is happy
    socket.data.userId = decoded.userId; // attach userId to socket
    socket.data.email = decoded.email;

    next();
  } catch (err) {
    next(new Error("Authentication failed"));
  }
};

