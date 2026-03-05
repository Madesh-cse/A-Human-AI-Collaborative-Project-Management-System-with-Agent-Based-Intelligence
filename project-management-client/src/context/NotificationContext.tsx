import React, { createContext, useEffect, useState, useContext } from "react";
import { connectSocket } from "../Socket/Socket";
import toast from "react-hot-toast";
import axios from "axios";

export interface TaskNotification {
  _id: string;
  title: string;
  description: string;
  assignedTo: string;
  createdAt: string;
  dueDate: string;
  status: "pending" | "accepted" | "rejected" | "in-progress" | "completed";
}

interface TaskNotificationContext {
  notifications: TaskNotification[];
  unreadCount: number;
  markAllRead: () => void;
  removeNotification: (taskId: string) => void;
}

const NotificationContext = createContext<TaskNotificationContext | null>(null);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [notifications, setNotifications] = useState<TaskNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const token = localStorage.getItem("userAuthToken");
    if (!token) return;

    // Fetch the initial notifications of a task
    const fetchTaskNotifications = async()=>{
      try{
        const response = await axios.get("http://localhost:5000/api/task/my-tasks",{
          headers:{
            Authorization: `Bearer ${token}`,
          }
        })
        const task = response.data.tasks;
        // updating the notifications state with the fetched tasks
        setNotifications(task);
        const pendingTask = task.filter((t:TaskNotification)=> t.status === "pending").length;
        setUnreadCount(pendingTask);
      }
      catch(err){
        console.error("Task fetch failed", err);
      }
    };

    fetchTaskNotifications();

    const socket = connectSocket(token);

    // 🔔 New Task
    const newTaskHandler = (data: {
      message: string;
      task: TaskNotification;
    }) => {
      toast.success(data.message);

      setNotifications((prev) => {
        const exists = prev.find((t) => t._id === data.task._id);
        if (exists) return prev;
        return [data.task, ...prev];
      });

      setUnreadCount((prev) => prev + 1);
    };

    //  Task Updated
    const updateHandler = (data: { task: TaskNotification }) => {
      setNotifications((prev) => {
        const updated = prev.map((task) =>
          task._id === data.task._id
            ? { ...task, ...data.task } // ✅ update everything
            : task,
        );

        if (
          data.task.status === "completed" ||
          data.task.status === "rejected"
        ) {
          return updated.filter((task) => task._id !== data.task._id);
        }

        return updated;
      });

      if (data.task.status === "completed" || data.task.status === "rejected") {
        setUnreadCount((prev) => (prev > 0 ? prev - 1 : 0));
      }
    };

    socket.on("task:new", newTaskHandler);
    socket.on("task:updated", updateHandler);

    return () => {
      socket.off("task:new", newTaskHandler);
      socket.off("task:updated", updateHandler);
    };
  }, []);

  const removeNotification = (taskId: string) => {
    setNotifications((prev) => prev.filter((task) => task._id !== taskId));
    setUnreadCount((prev) => (prev > 0 ? prev - 1 : 0));
  };

  const markAllRead = () => setUnreadCount(0);

  return (
    <NotificationContext.Provider
      value={{ notifications, unreadCount, markAllRead, removeNotification }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error("useNotifications must be inside provider");
  return ctx;
};
