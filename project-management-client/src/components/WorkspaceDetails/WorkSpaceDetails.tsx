import axios from "axios";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { NavLink } from "react-router-dom";
import { IoSettingsOutline } from "react-icons/io5";
import { FaEdit } from "react-icons/fa";
import { CgSandClock } from "react-icons/cg";
import { MdOutlineKeyboardArrowRight } from "react-icons/md";
import { IoHeadsetSharp } from "react-icons/io5";
import { FaRegStar } from "react-icons/fa";
import { IoMdPersonAdd } from "react-icons/io";
import { FaLock, FaHashtag } from "react-icons/fa";

interface GetWorkspaceName {
  _id: string;
  workspaceName: string;
}

interface Channel {
  _id: string;
  name: string;
  isPrivate: boolean;
}

interface DirectMessage {
  _id: string;
  name: string;
}

function WorkSpaceDetails() {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const [workspaceName, setWorkspaceName] = useState<GetWorkspaceName | null>(
    null,
  );
  const [channels, setChannels] = useState<Channel[]>([]);
  const [directMessage, setdirectMessage] = useState<DirectMessage[]>([]);

  const api = axios.create({
    baseURL: "http://localhost:5000/api",
    withCredentials: true,
  });

  api.interceptors.request.use((config) => {
    const token = localStorage.getItem("userAuthToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  // fetch the workspace detail from the server
  useEffect(() => {
    if (!workspaceId) return;

    const fetchWorkspace = async () => {
      try {
        const res = await api.get(`/workspace/client/${workspaceId}`);
        setWorkspaceName(res.data);
      } catch (err) {
        console.error("Failed to fetch workspace", err);
      }
    };

    fetchWorkspace();
  }, [workspaceId]);

  // fetch the channel data from the server
  useEffect(() => {
    if (!workspaceId) return;

    const fetchChannels = async () => {
      try {
        const res = await api.get(`/channel/workspace/${workspaceId}`);

        // 🔴 IMPORTANT: log this once
        console.log("Channels response:", res.data);

        setChannels(res.data.channels);
      } catch (err) {
        console.error("Failed to fetch channels", err);
      }
    };

    fetchChannels();
  }, [workspaceId]);

  // Fetch the DirectMessage data from the server
  useEffect(() => {
    if (!workspaceId) return;
    const fetchDM = async () => {
      try {
        const DmResponse = await api.get(
          `/conversation/workspace/${workspaceId}`,
        );
        setdirectMessage(DmResponse.data.conversation);
      } catch (err) {
        console.error("Failed to fetch the DM", err);
      }
    };
    fetchDM();
  }, [workspaceId]);

  return (
    <div className="workspace-container">
      <div className="container-position">
        <div className="workspace-title-flex">
          <h3>{workspaceName?.workspaceName}</h3>
          <div className="workspace-icon">
            <span className="setting">
              <IoSettingsOutline />
            </span>
            <span className="edit">
              <FaEdit />
            </span>
          </div>
        </div>
        <div className="trial-container">
          <div className="trail-flex">
            <p>
              <span className="sand-clock">
                <CgSandClock />
              </span>
              20 days left in trial
            </p>
            <p>
              <MdOutlineKeyboardArrowRight />
            </p>
          </div>
        </div>
      </div>
      <div className="main-content">
        <div className="extra-details">
          <div className="microphone">
            <span>
              <IoHeadsetSharp />
            </span>
            <p>Huddles</p>
          </div>
          <div className="microphone">
            <span>
              <IoHeadsetSharp />
            </span>
            <p>Directories</p>
          </div>
        </div>
        <hr className="title-line" />
        <div className="important-channel">
          <div className="important-content">
            <p>
              <span>
                <FaRegStar />
              </span>{" "}
              Starred
            </p>
            <p>Drag and drop the important stuff</p>
          </div>
          <div className="channel-section">
            <p className="channel-title">Channels</p>

            {channels.length === 0 ? (
              <p className="no-channel">No channels yet</p>
            ) : (
              channels.map((channel) => (
                <NavLink
                  key={channel._id}
                  to={`/workspace/${workspaceId}/channel/${channel._id}`}
                  state={{ workspaceName: workspaceName?.workspaceName }}
                  className={({ isActive }) =>
                    `channel-link ${isActive ? "active" : ""}`
                  }
                >
                  <span className="channel-icon">
                    {channel.isPrivate ? <FaLock /> : <FaHashtag />}
                  </span>
                  {channel.name}
                </NavLink>
              ))
            )}
          </div>
          <div className="channel-section">
            <p className="channel-title">Direct messages</p>

            {directMessage.map((dm) => (
              <NavLink
                key={dm._id}
                to={`/workspace/${workspaceId}/dm/${dm._id}`}
                state={{dmName: dm.name}}
                className={({ isActive }) =>
                  `channel-link ${isActive ? "active" : ""}`
                }
              >
                <span className="channel-icon">💬</span>
                {dm.name}
              </NavLink>
            ))}
          </div>
        </div>
      </div>
      <hr className="title-line-end" />
      <div className="footer-conetent">
        <p>Slack works better when you use it together.</p>
        <button className="invite-btn">
          <span>
            <IoMdPersonAdd />
          </span>
          Invite teammates
        </button>
      </div>
    </div>
  );
}

export default WorkSpaceDetails;
