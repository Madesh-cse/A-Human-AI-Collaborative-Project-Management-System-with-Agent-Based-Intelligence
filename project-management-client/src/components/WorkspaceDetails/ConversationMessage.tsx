import axios from "axios";
import { useEffect, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import { IoIosSearch } from "react-icons/io";
import { BsThreeDotsVertical } from "react-icons/bs";
import ChatInput from "../../Editor/SlateEditor";
import { FaRegStar } from "react-icons/fa";

function ConversationMessage() {
  const { dmId } = useParams<{ dmId: string }>();
  const location = useLocation();

  const [dmName, setDmName] = useState<string | null>(
    location.state?.dmName ?? null,
  );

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
      <div className="Editor-box">
        <ChatInput />
      </div>
    </div>
  );
}

export default ConversationMessage;
