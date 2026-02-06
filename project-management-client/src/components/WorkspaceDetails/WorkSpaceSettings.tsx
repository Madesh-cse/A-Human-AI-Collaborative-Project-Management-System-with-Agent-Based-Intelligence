import { useParams, useNavigate } from "react-router-dom"

function WorkSpaceSettings() {
    const { workspaceId } = useParams<{ workspaceId: string }>();
    const navigate = useNavigate();
  return (
       <div className="settings-modal">
      <h2>Workspace Settings</h2>

      <div
        className="integration-card"
        onClick={() =>
          navigate(`/workspace/${workspaceId}/integrations/github`)
        }
      >
        <h3>GitHub Integration</h3>
        <p>Connect your repositories</p>
        <button>Connect</button>
      </div>
    </div>
  )
}

export default WorkSpaceSettings