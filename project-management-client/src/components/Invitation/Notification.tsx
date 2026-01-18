import { useEffect, useState } from "react";
import { FetchInvites } from "./Invite";
import { AcceptInvite } from "./Invite";
import { useNavigate } from "react-router-dom";

interface Invite {
  _id: string;
  email: string;
  status: string;
  workspace: {
    _id: string;
    workspaceName: string;
    workspaceInitialName: string;
  };
}

const Notifications = () => {
  const [invites, setInvites] = useState<Invite[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    loadInvites();
  }, []);

  const loadInvites = async () => {
    try {
      const data = await FetchInvites();
      setInvites(data);
    } catch (err: any) {
      setError("Failed to load invites");
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (inviteId: string) => {
    try {
      const res = await AcceptInvite(inviteId);
      // Remove accepted invite from UI
      setInvites((prev) => prev.filter((i) => i._id !== inviteId));

      // Redirect to workspace
      navigate(`/workspace/${res.workspace._id}`);
    } catch (err) {
      alert("Failed to accept invite");
    }
  };

  if (loading) return <p>Loading invites...</p>;
  if (error) return <p>{error}</p>;

  return (
    <div className="notifications">
      <h2>Workspace Invites</h2>

      {invites.length === 0 ? (
        <p>No pending invitations</p>
      ) : (
        invites.map((invite) => (
          <div key={invite._id} className="invite-card">
            <div className="invite-info">
              <div className="workspace-avatar">
                {invite.workspace.workspaceInitialName}
              </div>
              <div>
                <h4>{invite.workspace.workspaceName}</h4>
                <p>You’ve been invited to join this workspace</p>
              </div>
            </div>

            <button
              className="accept-btn"
              onClick={() => handleAccept(invite._id)}
            >
              Accept
            </button>
          </div>
        ))
      )}
    </div>
  );
};

export default Notifications;
