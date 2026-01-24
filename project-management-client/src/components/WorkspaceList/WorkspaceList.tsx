import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { FaArrowRightLong } from "react-icons/fa6";
import { Link } from "react-router-dom";
import { FaPlus } from "react-icons/fa";

interface Workspace {
  _id: string;
  workspaceName: string;
  workspaceInitialName: string;
  workspaceLogo?: string;
}

interface userDetails {
  email: string;
  avatar: string;
}

const WorkspaceList = () => {
  const navigate = useNavigate();
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [userDetails, setuserDetails] = useState<userDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchWorkspaces = async () => {
      try {
        const token = localStorage.getItem("userAuthToken");

        const res = await axios.get(
          "http://localhost:5000/api/workspace/my-workspace",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            withCredentials: true,
          },
        );

        setWorkspaces(res.data.workspaces);
      } catch (err: any) {
        setError(err.response?.data?.message || "Failed to load workspaces");
      } finally {
        setLoading(false);
      }
    };

    fetchWorkspaces();
  }, []);

  // get the user image and email

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const token = localStorage.getItem("userAuthToken");
        const ProfileResponse = await axios.get(
          "http://localhost:5000/api/user/me",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            withCredentials: true,
          },
        );
        setuserDetails(ProfileResponse.data);
      } catch (err: any) {
        console.error("Failed to fetch user profile", error);
      }
    };
    fetchUserProfile();
  }, []);

  const handleWorkspaceClick = (workspaceId: string) => {
    navigate(`/client/${workspaceId}`);
  };

  if (loading) {
    return <p className="loading-text">Loading workspaces...</p>;
  }

  return (
    <div className="workspace-list-container">
      <div className="workspace-title-container">
        <img
          src="https://a.slack-edge.com/bv1-13/slack_logo-e971fd7.svg"
          alt=""
        />
        <div className="Another-account">
          <p className="para">Missing something</p>
          <p className="account">Sign in to another account</p>
        </div>
      </div>
      <div className="workspace-list-content">
        <div className="workspace-list-title">
          <h2>Welcome back!</h2>
          <p>Choose a workspace to get back to work with your team.</p>
        </div>
        <div className="list-of-items">
          <h4>Ready to launch</h4>
          <p>{userDetails?.email}</p>
          {error && <p className="error-text">{error}</p>}

          {workspaces.length === 0 ? (
            <p>You don’t have any workspaces yet.</p>
          ) : (
            <div className="workspace-list">
              {workspaces.map((workspace) => (
                <div
                  key={workspace._id}
                  className="workspace-card"
                  onClick={() => handleWorkspaceClick(workspace._id)}
                >
                  <div className="initial-name-content">
                    <div className="workspace-avatar">
                      {workspace.workspaceInitialName}
                    </div>
                    <div className="workspace-info">
                      <h4>{workspace.workspaceName}</h4>
                      <div className="user-profile">
                        {userDetails?.avatar ? (
                          <img
                            src={`http://localhost:5000/uploads/avatars/${userDetails.avatar}`}
                            alt=""
                          />
                        ) : (
                          ""
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="list-icon">
                    <FaArrowRightLong />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="divider-line">
          <span>OR</span>
        </div>
        <div className="create-workspace">
          <h2>Create new workspace</h2>
          <Link to='/client-workspace'>
            <div className="workspace-card-create">
              <div className="workspace-create-flex">
                <div className="workspace-create-first-content">
                    <div className="workspace-box">
                        <FaPlus/>
                    </div>
                    <p>Create a new workspace</p>
                </div>
                 <div className="list-icon">
                    <FaArrowRightLong />
                  </div>
              </div>
            </div>
          </Link>
          <div className="extra-info">
            <p>
              By continuing, you agree to our main services agreement, user
              terms of service and Slack supplemental terms. Additional
              disclosures are available in our privacy policy and cookie policy.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WorkspaceList;
