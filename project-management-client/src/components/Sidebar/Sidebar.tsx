import axios from "axios";
import { useState, useEffect, useMemo, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { BiBell } from "react-icons/bi";
import { MdAddHomeWork } from "react-icons/md";
import { TbMessages } from "react-icons/tb";
import { LuFiles } from "react-icons/lu";
import { MdMoreHoriz } from "react-icons/md";
import { IoSettingsOutline } from "react-icons/io5";
import Logout from "../Login/Logout";

interface WorkspaceInitialName {
  _id: string;
  workspaceInitialName: string;
}

interface User {
  name: string;
  avatar: string;
}

const sidebarItems = [
  { id: "home", label: "Home", icon: <MdAddHomeWork />, route: "/home" },
  { id: "activity", label: "Activity", icon: <BiBell />, route: "/activity" },
  {
    id: "messages",
    label: "Messages",
    icon: <TbMessages />,
    route: "/messages",
  },
  { id: "files", label: "Files", icon: <LuFiles />, route: "/files" },
  { id: "more", label: "more", icon: <MdMoreHoriz />, route: "/more" },
];

function Sidebar() {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const navigate = useNavigate();
  const [workspaceData, setWorkspaceData] =
    useState<WorkspaceInitialName | null>(null);
  const [user, setUser] = useState<User | null>(null);

  const isRefreshing = useRef(false);
  const failedQueue = useRef<any[]>([]);

  const api = useMemo(() => {
    const instance = axios.create({
      baseURL: "http://localhost:5000/api",
      withCredentials: true,
    });

    // REQUEST
    instance.interceptors.request.use((config) => {
      const token = localStorage.getItem("userAuthToken");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    // RESPONSE
    instance.interceptors.response.use(
      (res) => res,
      async (error) => {
        const originalRequest = error.config;

        // If already retried → logout
        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          // Prevent multiple refresh calls
          if (isRefreshing.current) {
            return new Promise((resolve, reject) => {
              failedQueue.current.push({ resolve, reject });
            }).then((token) => {
              originalRequest.headers.Authorization = `Bearer ${token}`;
              return instance(originalRequest);
            });
          }

          isRefreshing.current = true;

          try {
            const response = await axios.post(
              "http://localhost:5000/api/user/refresh",
              {},
              { withCredentials: true },
            );

            const newAccessToken = response.data.accessToken;

            localStorage.setItem("userAuthToken", newAccessToken);

            // Retry queued requests
            failedQueue.current.forEach((p) => p.resolve(newAccessToken));
            failedQueue.current = [];

            originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

            return instance(originalRequest);
          } catch (refreshError) {
            failedQueue.current.forEach((p) => p.reject(refreshError));
            failedQueue.current = [];

            localStorage.removeItem("userAuthToken");
            navigate("/login");
            return Promise.reject(refreshError);
          } finally {
            isRefreshing.current = false;
          }
        }

        return Promise.reject(error);
      },
    );

    return instance;
  }, [navigate]);

  useEffect(() => {
    if (!workspaceId) return;

    const fetchWorkspace = async () => {
      try {
        const response = await api.get(`/workspace/client/${workspaceId}`);
        setWorkspaceData(response.data);
      } catch (error) {
        console.error("Failed to fetch workspace", error);
      }
    };

    fetchWorkspace();
  }, [workspaceId, api]);

  // get the user avatar image
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await api.get("/user/me");
        setUser(res.data);
      } catch (err) {
        console.error("Failed to fetch user", err);
      }
    };

    fetchUser();
  }, [api]);

  return (
    <div className="sideBar-content">
      <div className="Workspace_Initial_value-client">
        {workspaceData?.workspaceInitialName || "WS"}
      </div>

      <div className="sidebar-section">
        {sidebarItems.map(({ id, label, icon, route }) => (
          <div
            key={id}
            className="sidebar-item"
            onClick={() => {
              if (!workspaceId) return;
              navigate(`/workspace/${workspaceId}${route}`);
            }}
          >
            <div className="sidebar-icon">{icon}</div>
            <div className="content">
              <p>{label}</p>
            </div>
          </div>
        ))}
        <hr className="line" />
        <div
          className="sidebar-item"
          onClick={() => navigate(`/workspace/${workspaceId}/settings`)}
        >
          <div className="sidebar-icon">
            <IoSettingsOutline />
          </div>
          <div className="content">
            <p>Admin</p>
          </div>
        </div>
        <div className="logout">
          <Logout />
        </div>
        <div className="Workspace_Initial-image">
          {user?.avatar ? (
            <img
              src={`http://localhost:5000/uploads/avatars/${user.avatar}`}
              alt="avatar"
              className="workspace-avatar"
            />
          ) : (
            <span>
              {user?.name?.charAt(0).toUpperCase() ||
                workspaceData?.workspaceInitialName ||
                "WS"}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export default Sidebar;
