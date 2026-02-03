import axios from "axios";
import { useEffect, useState, useCallback } from "react";
import { useParams, NavLink } from "react-router-dom";
import socket from "../../Socket/Socket";
import { IoSettingsOutline } from "react-icons/io5";
import { FaEdit, FaLock, FaHashtag, FaRegStar } from "react-icons/fa";
import { FaHeadphones } from "react-icons/fa";
import { CgSandClock } from "react-icons/cg";
import { MdOutlineKeyboardArrowRight } from "react-icons/md";
import {  IoMdPersonAdd } from "react-icons/io";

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

  const [workspaceName, setWorkspaceName] =
    useState<GetWorkspaceName | null>(null);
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

  // =========================
  // FETCH FUNCTIONS
  // =========================

  const fetchWorkspace = useCallback(async () => {
    if (!workspaceId) return;
    const res = await api.get(`/workspace/client/${workspaceId}`);
    setWorkspaceName(res.data);
  }, [workspaceId]);

  const fetchChannels = useCallback(async () => {
    if (!workspaceId) return;
    const res = await api.get(`/channel/workspace/${workspaceId}`);
    setChannels(res.data.channels);
  }, [workspaceId]);

  const fetchDM = useCallback(async () => {
    if (!workspaceId) return;
    const res = await api.get(`/conversation/workspace/${workspaceId}`);
    setdirectMessage(res.data.conversation);
  }, [workspaceId]);

  // =========================
  // INITIAL LOAD
  // =========================

  useEffect(() => {
    fetchWorkspace();
    fetchChannels();
    fetchDM();
  }, [fetchWorkspace, fetchChannels, fetchDM]);

  // =========================
  // SOCKET WORKSPACE JOIN
  // =========================

  useEffect(() => {
    if (workspaceId) {
      socket.emit("join-workspace", workspaceId);
    }
  }, [workspaceId]);

  // =========================
  // REALTIME DM UPDATE
  // =========================

  useEffect(() => {
    socket.on("dm-created", (dm: DirectMessage) => {
      setdirectMessage((prev) => {
        if (prev.some((d) => d._id === dm._id)) return prev;
        return [...prev, dm];
      });
    });

    socket.on("workspace:member-joined", () => {
      fetchDM();
    });

    return () => {
      socket.off("dm-created");
      socket.off("workspace:member-joined");
    };
  }, [fetchDM]);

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
              <FaHeadphones />
            </span>
            <p>Huddles</p>
          </div>
          <div className="microphone">
            <span>
              <FaHeadphones />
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
            {channels.map((channel) => (
              <NavLink
                key={channel._id}
                to={`/workspace/${workspaceId}/channel/${channel._id}`}
                className={({ isActive }) =>
                  `channel-link ${isActive ? "active" : ""}`
                }
              >
                <span className="channel-icon">
                  {channel.isPrivate ? <FaLock /> : <FaHashtag />}
                </span>
                {channel.name}
              </NavLink>
            ))}
          </div>

          <div className="channel-section">
            <p className="channel-title">Direct messages</p>

            {directMessage.map((dm) => (
              <NavLink
                key={dm._id}
                to={`/workspace/${workspaceId}/dm/${dm._id}`}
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
