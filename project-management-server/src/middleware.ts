import { NextFunction, Request, Response } from "express";
import User from "./model/user";

const jwt = require("jsonwebtoken");

export const verifyUser = async(req:Request, res:Response, next:NextFunction) => {
  const authHeader = req.headers.authorization;
  console.log("AUTH HEADER:", authHeader);

  if (!authHeader) {
    return res.status(401).json({ message: "No token provided" });
  }

  const token = authHeader.split(" ")[1];
  // console.log("RAW TOKEN:", token);

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET) as {
      userId: string;
      email: string;
    };

    const user = await User.findById(decoded.userId).select("_id email name");
    console.log("USER FROM DB:", user);

    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }


    req.user = {
      id: user._id,
      email: user.email,
      name: user.name
    };
    console.log("USER", req.user);

    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid token" });
  }
};


