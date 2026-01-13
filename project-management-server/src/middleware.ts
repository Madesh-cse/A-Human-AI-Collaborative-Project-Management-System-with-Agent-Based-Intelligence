import { NextFunction, Request, Response } from "express";

const jwt = require("jsonwebtoken");

export const verifyUser = (req:Request, res:Response, next:NextFunction) => {
  const authHeader = req.headers.authorization;
  console.log("AUTH HEADER:", authHeader);

  if (!authHeader) {
    return res.status(401).json({ message: "No token provided" });
  }

  const token = authHeader.split(" ")[1];
  

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = {
      id: decoded.userId,
      email: decoded.email,
    };
    console.log("USER", req.user);

    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid token" });
  }
};


