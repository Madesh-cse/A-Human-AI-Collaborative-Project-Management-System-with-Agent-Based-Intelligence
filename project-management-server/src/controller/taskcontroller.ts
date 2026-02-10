import { NextFunction, Request, Response } from "express";
import { io } from "../app";
import TaskschemaData from "../model/task";
import { getUserSocket } from "../socket/onlineusers";

// create a task 
export const createTaskFromMessage = async(req:Request, res:Response, next:NextFunction)=>{
    try{
        const {title,description,assignedTo,dueDate,workspaceId} = req.body;
        // create a task in a DB
        const task = await TaskschemaData.create({
            title,
            description,
            assignedTo,
            dueDate,
            workspaceId,
            createdBy: req.user?.id
        });

        const socketId = getUserSocket(task.assignedTo.toString());

        if(socketId){
            io.to(socketId).emit("task:new",{
                message:"New task is assigned to you",
                task
            })
        }
        return res.status(201).json({
            success:"true",
            message:"Task is created successfully",
            task
        })

    }
    catch(err:any){
        return res.status(500).json({
            success:"false",
            message:"Task creation is failed",
            err
        })
    }
}