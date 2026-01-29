import axios from "axios";
import { useEffect, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import { IoIosSearch } from "react-icons/io";
import { BsThreeDotsVertical } from "react-icons/bs";
import ChatInput from "../../Editor/SlateEditor";
import { FaRegStar } from "react-icons/fa";
import socket from "../../Socket/Socket";

interface Message {
  _id: string;
  text: string;
  sender: {
    _id: string;
    name: string;
  };
  createdAt: string;
}

function ConversationMessage() {
  const { dmId } = useParams<{ dmId: string }>();
  const location = useLocation();

  const [dmName, setDmName] = useState<string | null>(
    location.state?.dmName ?? null,
  );

  const [messages, setMessages] = useState<Message[]>([]);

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

  // fetch the previous message
  useEffect(() => {
    if (!dmId) {
      return;
    }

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
      } catch (err: any) {
        console.error("failed to fetch the messages", err);
      }
    };

    fetchMessage();
  }, [dmId]);

  // connect the room
  useEffect(() => {
    if (!dmId) {
      return;
    }

    socket.emit("join-conversation", dmId);
    socket.on("recieve-message", (messages: Message) => {
      setMessages((prev) => [...prev, messages]);
    });

    // clean up function
    return () => {
      socket.off("recieve-message");
    };
  }, [dmId]);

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
        {messages.map((msg) => (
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
      <div className="Editor-box">
        <ChatInput conversationId={dmId!} />
      </div>
    </div>
  );
}

export default ConversationMessage;
