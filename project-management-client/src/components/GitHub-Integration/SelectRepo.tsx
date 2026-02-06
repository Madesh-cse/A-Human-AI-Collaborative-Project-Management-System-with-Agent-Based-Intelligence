import axios from "axios";
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";

interface Repo {
  repoId: string;
  name: string;
  fullName: string;
  private: boolean;
  url: string;
}

function SelectRepo() {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const navigate = useNavigate();

  const [repos, setRepos] = useState<Repo[]>([]);
  const [selectRepos, setSelectRepos] = useState<Repo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const token = localStorage.getItem("userAuthToken");

  useEffect(() => {
    const fetchRepos = async () => {
      try {
        const res = await axios.get(
          `http://localhost:5000/api/github/repos/${workspaceId}`,
          {
            headers: { Authorization: `Bearer ${token}` },
            withCredentials: true,
          }
        );

        setRepos(res.data);
      } catch (err) {
        console.error("Error fetching repos", err);
        setError("Failed to fetch GitHub repositories");
      } finally {
        setLoading(false);
      }
    };

    fetchRepos();
  }, [workspaceId]);

  const toggleRepo = (repo: Repo) => {
    setSelectRepos((prev) =>
      prev.some((r) => r.repoId === repo.repoId)
        ? prev.filter((r) => r.repoId !== repo.repoId)
        : [...prev, repo]
    );
  };

  const saveSelectedRepos = async () => {
    try {
      await axios.post(
        `http://localhost:5000/api/github/link-repos/${workspaceId}`,
        { repos: selectRepos },
        {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        }
      );

      navigate(`/workspace/${workspaceId}`);
    } catch (err) {
      console.error("Error saving selected repos", err);
      alert("Failed to save selected repositories");
    }
  };

  if (loading) return <div>Loading repositories...</div>;
  if (error) return <div>{error}</div>;

  return (
    <div className="repo-select-container">
      <h2>Connect GitHub repositories</h2>
      <p className="subtitle">
        Select repositories you want to sync with this workspace.
      </p>

      <div className="repo-grid">
        {repos.map((repo) => (
          <div
            key={repo.repoId}
            className={`repo-card ${
              selectRepos.some((r) => r.repoId === repo.repoId) ? "active" : ""
            }`}
            onClick={() => toggleRepo(repo)}
          >
            <h4>
              {repo.name}
              {repo.private && <span className="private-badge">Private</span>}
            </h4>
            <p>{repo.fullName}</p>
          </div>
        ))}
      </div>

      <div className="repo-footer">
        <button onClick={saveSelectedRepos} disabled={!selectRepos.length}>
          Connect {selectRepos.length} Repositories
        </button>
      </div>
    </div>
  );
}

export default SelectRepo;
