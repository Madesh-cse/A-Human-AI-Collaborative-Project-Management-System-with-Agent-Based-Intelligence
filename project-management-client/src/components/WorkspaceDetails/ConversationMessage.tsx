import axios from "axios";
import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import { IoIosSearch } from "react-icons/io";
import { BsThreeDotsVertical } from "react-icons/bs";
import ChatInput from "../../Editor/SlateEditor";
import { FaRegStar } from "react-icons/fa";
import { getSocket } from "../../Socket/Socket";

interface Message {
  _id: string;
  text: string;
  sender: {
    _id: string;
    name: string;
  };
  createdAt: string;
}

const getDayLabel = (dateString: string) => {
  const msgDate = new Date(dateString);
  const today = new Date();

  const isToday = msgDate.toDateString() === today.toDateString();

  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  const isYesterday = msgDate.toDateString() === yesterday.toDateString();

  if (isToday) return "Today";
  if (isYesterday) return "Yesterday";

  return msgDate.toLocaleDateString("en-US", {
    weekday: "long",
  });
};

function ConversationMessage() {
  const { dmId } = useParams<{ dmId: string }>();
  const location = useLocation();
  const bottomRef = useRef<HTMLDivElement>(null);

  const [dmName, setDmName] = useState<string | null>(
    location.state?.dmName ?? null,
  );

  const [messages, setMessages] = useState<Message[]>([]);

  // Fetch DM name
  useEffect(() => {
    if (dmName || !dmId) return;

    const fetchDM = async () => {
      try {
        const token = localStorage.getItem("userAuthToken");

        const res = await axios.get(
          `http://localhost:5000/api/conversation/${dmId}`,
          {
            headers: { Authorization: `Bearer ${token}` },
            withCredentials: true,
          },
        );

        setDmName(res.data.name);
      } catch (err) {
        console.error("Failed to fetch DM name", err);
      }
    };

    fetchDM();
  }, [dmId, dmName]);

  // Fetch previous messages
  useEffect(() => {
    if (!dmId) return;

    const fetchMessage = async () => {
      try {
        const token = localStorage.getItem("userAuthToken");

        const MessageRes = await axios.get(
          `http://localhost:5000/api/message/${dmId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        setMessages(MessageRes.data.messages);
      } catch (err) {
        console.error("Failed to fetch messages", err);
      }
    };

    fetchMessage();
  }, [dmId]);

  // Socket real-time messages
  useEffect(() => {
    if (!dmId) return;

    const socket = getSocket();
    if(!socket) return;

    socket.emit("join-conversation", dmId);

    socket.on("recieve-message", (message: Message) => {
      setMessages((prev) => [...prev, message]);
    });

    return () => {
      socket.off("recieve-message");
    };
  }, [dmId]);

  // Auto scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Group messages by day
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
      <div className="chat-header-flex">
        <div className="chat-header-name">
          <p>
            <span>
              <FaRegStar />
            </span>{" "}
            {dmName}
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
      <div className="chat-body">
        {Object.entries(groupedMessages).map(([day, msgs]: any) => (
          <div key={day} className="day-group">
            <div className="day-divider">
              <span>{day}</span>
            </div>
            {msgs.map((msg: Message) => (
              <div key={msg._id} className="slack-message">
                <div className="avatar">
                  {msg.sender.name.charAt(0).toUpperCase()}
                </div>

                <div className="message-content">
                  <div className="message-header">
                    <span className="username">{msg.sender.name}</span>
                    <span className="timestamp">
                      {new Date(msg.createdAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>

                  <div className="message-text">{msg.text}</div>
                </div>
              </div>
            ))}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <div className="Editor-box">
        <ChatInput conversationId={dmId!} />
      </div>
    </div>
  );
}

export default ConversationMessage;
