import axios from "axios";
import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import { IoIosSearch } from "react-icons/io";
import { BsThreeDotsVertical } from "react-icons/bs";
import { FaRegStar } from "react-icons/fa";
import ChatInput from "../../Editor/SlateEditor";
import { getSocket } from "../../Socket/Socket";
import { useNotifications } from "../../context/NotificationContext";
import TaskPanel from "../Task/TaskPanel";

interface Message {
  _id: string;
  text: string;
  sender: {
    _id?: string;
    name: string;
  };
  senderName?: string;
  isAI?: boolean;
  createdAt: string;

  stackoverflow?: {
    title: string;
    link: string;
  };
  github?: string;
}

const getDayLabel = (dateString: string) => {
  const msgDate = new Date(dateString);
  const today = new Date();

  if (msgDate.toDateString() === today.toDateString()) return "Today";

  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (msgDate.toDateString() === yesterday.toDateString()) return "Yesterday";

  return msgDate.toLocaleDateString("en-US", { weekday: "long" });
};

function ConversationMessage() {
  const { dmId } = useParams<{ dmId: string }>();
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const location = useLocation();
  const bottomRef = useRef<HTMLDivElement>(null);

  const [dmName, setDmName] = useState<string | null>(
    location.state?.dmName ?? null,
  );

  const [messages, setMessages] = useState<Message[]>([]);
  const [activeTab, setActiveTab] = useState<"chat" | "task">("chat");

  const { unreadCount, markAllRead } = useNotifications();

  /* Fetch DM Name */
  useEffect(() => {
    if (dmName || !dmId) return;

    const fetchDM = async () => {
      const token = localStorage.getItem("userAuthToken");
      const res = await axios.get(
        `http://localhost:5000/api/conversation/${dmId}`,
        { headers: { Authorization: `Bearer ${token}` } },
      );
      setDmName(res.data.name);
    };

    fetchDM();
  }, [dmId, dmName]);

  /* Fetch Previous Messages */
  useEffect(() => {
    if (!dmId) return;

    const fetchMessage = async () => {
      const token = localStorage.getItem("userAuthToken");
      const res = await axios.get(`http://localhost:5000/api/message/${dmId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMessages(res.data.messages);
    };

    fetchMessage();
  }, [dmId]);

  /* Socket Live Messages */
  useEffect(() => {
    if (!dmId) return;

    const socket = getSocket();
    if (!socket) return;

    socket.emit("join-conversation", dmId);

    socket.on("recieve-message", (message: Message) => {
      console.log("CLIENT RECEIVED:", message);
      setMessages((prev) => [...prev, message]);
    });

    return () => {
      socket.off("recieve-message");
    };
  }, [dmId]);

  /* Auto Scroll */
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  /* Group Messages by Day */
  const groupedMessages = useMemo(() => {
    return messages.reduce((groups: any, msg) => {
      const day = getDayLabel(msg.createdAt);
      if (!groups[day]) groups[day] = [];
      groups[day].push(msg);
      return groups;
    }, {});
  }, [messages]);

  return (
    <div className="chat-container">
      {/* Header */}
      <div className="chat-header-flex">
        <div className="chat-header-name">
          <p>
            <FaRegStar /> {dmName}
          </p>
        </div>

        <div className="chat-header-logo">
          <div className="icon-box">
            <IoIosSearch />
          </div>
          <div className="icon-box">
            <BsThreeDotsVertical />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="chat-tabs">
        <button
          className={`tab-btn ${activeTab === "chat" ? "active" : ""}`}
          onClick={() => setActiveTab("chat")}
        >
          💬 Conversation
        </button>

        <button
          className={`tab-btn ${activeTab === "task" ? "active" : ""}`}
          onClick={() => {
            setActiveTab("task");
            markAllRead();
          }}
        >
          ✅ Tasks
          {unreadCount > 0 && <span className="task-badge">{unreadCount}</span>}
        </button>
      </div>

      {/* Body */}
      <div className="chat-body-wrapper">
        {activeTab === "chat" ? (
          <div className="chat-body">
            {Object.entries(groupedMessages).map(([day, msgs]: any) => (
              <div key={day} className="day-group">
                <div className="day-divider">
                  <span>{day}</span>
                </div>

                {msgs.map((msg: Message) => {
                  const isAI = msg.isAI;

                  return (
                    <div
                      key={msg._id}
                      className={`slack-message ${isAI ? "ai-message" : ""}`}
                    >
                      <div className="avatar">
                        {isAI ? "🤖" : msg.sender.name?.charAt(0).toUpperCase()}
                      </div>

                      <div className="message-content">
                        <div className="message-header">
                          <span className="username">
                           {isAI ? msg.senderName || "AI Assistant" : msg.sender?.name}
                          </span>

                          <span className="timestamp">
                            {new Date(msg.createdAt).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </div>
                        <div className="message-text">
                          {/* AI Reply */}
                          {msg.text.split("\n").map((line, index) => (
                            <div key={index}>{line}</div>
                          ))}

                          {/* StackOverflow Link */}
                          {msg.stackoverflow && (
                            <div className="stackoverflow-box">
                              <p className="so-title">🔎 StackOverflow:</p>

                              <a
                                href={msg.stackoverflow.link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="so-link"
                              >
                                {msg.stackoverflow.title}
                              </a>
                            </div>
                          )}

                          {/* GitHub Link */}
                          {msg.github && (
                            <div className="github-box">
                              <p className="github-title">🐙 GitHub Issue:</p>

                              <a
                                href={msg.github}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="github-link"
                              >
                                View related issue
                              </a>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}

            <div ref={bottomRef} />
          </div>
        ) : (
          <TaskPanel />
        )}
      </div>

      {/* Editor */}
      {activeTab === "chat" && (
        <div className="Editor-box">
          <ChatInput conversationId={dmId!} workspaceId={workspaceId!} />
        </div>
      )}
    </div>
  );
}

export default ConversationMessage;
