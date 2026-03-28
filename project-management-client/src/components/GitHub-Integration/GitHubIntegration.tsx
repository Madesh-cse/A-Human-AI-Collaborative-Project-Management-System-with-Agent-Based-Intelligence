import { useParams } from "react-router-dom";

function GitHubIntegration() {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const connectGitHub = () => {
    window.location.href = `http://localhost:5000/api/github/redirect?workspaceId=${workspaceId}`;
  };
  return (
    <div className="github-connect-page">
      <div className="connect-card">
        <h2>Connect GitHub</h2>
        <p>Authorize GitHub to access your repositories</p>

        <button onClick={connectGitHub}>Connect GitHub</button>
      </div>
    </div>
  );
}

export default GitHubIntegration;
