import React, { createContext, useEffect, useState } from "react";
import { getSocket } from "../Socket/Socket";
import toast from "react-hot-toast"
import { useContext } from "react";

 // create a structure interface of task notification
 export interface TaskNotification{
    id:string
    title: string;
    description: string;
    assignedTo: string;
    createdAt: string
 }

 // Have TaskNotification Context in a Global Application
 interface TaskNotificationContext{
    notifications: TaskNotification[];
    unreadCount: number;
    markallRead:()=>void;
 }

 // create context 
const NotificationContext = createContext<TaskNotificationContext | null>(null);

export const NotificationProvider: React.FC<{children:React.ReactNode}> = ({children,})=>{
    // create a state varaible for a handle notification and readcount
    const[notifications,setnotification] = useState<TaskNotification[]>([]);
    const [unreadCount,setunreadCount] = useState(0);

    useEffect(()=>{
        const socket = getSocket();
        if(!socket){
            return
        }

        const handler = (data:{message: string, task:TaskNotification})=>{
            toast.success(data.message);
            setnotification((prev)=>[data.task, ...prev]);
            setunreadCount((prev)=>prev + 1);
        };
        socket.on("task:new", handler);

        // cleanup the socket
        return()=>{
            socket.off("task:new", handler)
        }
    },[])

    const markallRead = ()=> setunreadCount(0);
    return(
        <NotificationContext.Provider value={{notifications,unreadCount,markallRead}}>
            {children}
        </NotificationContext.Provider>
    )
};

// create a custome hook

export const useNotifications = () => {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error("useNotifications must be inside provider");
  return ctx;
};