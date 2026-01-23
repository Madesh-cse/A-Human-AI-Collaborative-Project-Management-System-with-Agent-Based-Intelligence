import { useParams } from "react-router-dom";
import { useLocation } from "react-router-dom";

function MainContent() {
  const { workspaceId, channelId } = useParams();
  const location = useLocation();
  const workspaceName = location.state?.workspaceName
  if (!channelId) {
    return (
      <div>
        <p>Select a channel to start messaging</p>
      </div>
    );
  }
  return (
    <div>
      <h3># Channel</h3>
      <h2>{workspaceName}</h2>
      <p>Workspace: {workspaceId}</p>
      <p>Channel ID: {channelId}</p>
    </div>
  );
}

export default MainContent;
