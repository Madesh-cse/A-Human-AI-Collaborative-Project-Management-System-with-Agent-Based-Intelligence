import axios from "axios";
import { useEffect, useState, useCallback,useRef } from "react";
import { useParams, NavLink } from "react-router-dom";
import { getSocket } from "../../Socket/Socket";
import { IoSettingsOutline } from "react-icons/io5";
import { FaEdit, FaLock, FaHashtag, FaRegStar } from "react-icons/fa";
import { FaHeadphones } from "react-icons/fa";
import { CgSandClock } from "react-icons/cg";
import { MdOutlineKeyboardArrowRight } from "react-icons/md";
import { IoMdPersonAdd } from "react-icons/io";
import DashBoardInviteMemberModel from "../Model/DashBoardInviteMember";
import type { DashBoardInviteProcess } from "../Model/DashBoardInviteMember";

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

interface GitRepos {
  _id: string;
  name: string;
  private: boolean;
  url: string;
}

type AllowedField = Pick<GitRepos, "_id" | "name">;

function WorkSpaceDetails() {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const inviteRef =  useRef<DashBoardInviteProcess>(null)

  const [workspaceName, setWorkspaceName] = useState<GetWorkspaceName | null>(null);
  const [channels, setChannels] = useState<Channel[]>([]);
  const [directMessage, setDirectMessage] = useState<DirectMessage[]>([]);
  const [gitRepos, setGitRepos] = useState<AllowedField[]>([]);

  const api = axios.create({
    baseURL: "http://localhost:5000/api",
    withCredentials: true,
  });

  api.interceptors.request.use((config) => {
    const token = localStorage.getItem("userAuthToken");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  });

  // fetch the workspace name, channels and direct message for the workspace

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
    const res = await api.get(`/workspace/conversation/${workspaceId}`);
    setDirectMessage(res.data.conversation);
  }, [workspaceId]);

  // fetch the github repo from the backend
  const fetchLinkedRepo = useCallback(async () => {
    if (!workspaceId) return;
    const res = await api.get(`/github/linked-repos/${workspaceId}`);
    setGitRepos(res.data);
  }, [workspaceId]);

  // Have a initial fetch for the linked GitHub repos when the workspace details component mounts

  useEffect(() => {
    fetchWorkspace();
    fetchChannels();
    fetchDM();
    fetchLinkedRepo();
  }, [fetchWorkspace, fetchChannels, fetchDM, fetchLinkedRepo]);

  // ================= SOCKET =================

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    if (workspaceId) {
      socket.emit("join-workspace", workspaceId);
    }
  }, [workspaceId]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    socket.on("dm-created", () => {
      fetchDM();
    });

    return () => {
      socket.off("dm-created");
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
              Discuss decide deliver quickly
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
            <FaHeadphones />
            <p>Huddles</p>
          </div>
        </div>

        <hr className="title-line" />

        <div className="important-channel">
          <div className="important-content">
            <p>
              <FaRegStar /> Starred
            </p>
            <p>Drag and drop the important stuff</p>
          </div>

          {/* CHANNELS */}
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

          {/* DIRECT MESSAGES */}
          <div className="channel-section">
            <p className="channel-title">Direct Messages</p>

            {directMessage.map((dm) => (
              <NavLink
                key={dm._id}
                to={`/workspace/${workspaceId}/dm/${dm._id}`}
                className={({ isActive }) =>
                  `channel-link ${isActive ? "active" : ""}`
                }
              >
                <span className="channel-icon">💬</span>
                {dm.name === "You" ? "You" : dm.name}
              </NavLink>
            ))}
          </div>
          {/* Respostiry Link workspace */}
          <div className="channel-section">
            <p className="channel-title">GitHub Repositories</p>

            {gitRepos.map((repo) => (
              <NavLink
                key={repo._id}
                to={`/workspace/${workspaceId}/github/${repo.name}`}
                className={({ isActive }) =>
                  `channel-link ${isActive ? "active" : ""}`
                }
              >
                <span className="channel-icon">🐙</span>
                {repo.name}
              </NavLink>
            ))}

            {!gitRepos.length && (
              <p className="empty">No repositories connected</p>
            )}
          </div>
        </div>
      </div>

      <hr className="title-line-end" />

      <div className="footer-conetent">
        <p>Slack works better when you use it together.</p>
        <button className="invite-btn" onClick={()=>inviteRef.current?.open()}>
          <IoMdPersonAdd />
          Invite teammates
        </button>
      </div>
      <DashBoardInviteMemberModel ref={inviteRef} workspaceName={workspaceName?.workspaceName} workspaceId={workspaceId}/>
    </div>
  );
}

export default WorkSpaceDetails;
