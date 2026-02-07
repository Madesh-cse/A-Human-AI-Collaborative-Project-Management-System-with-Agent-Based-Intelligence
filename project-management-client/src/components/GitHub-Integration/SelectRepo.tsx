import axios from "axios";
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";

interface Repo {
  repoId: number;
  name: string;
  fullName?: string;
  private: boolean;
  url: string;
}

function SelectRepo() {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const navigate = useNavigate();

  const [repos, setRepos] = useState<Repo[]>([]);
  const [selectedRepos, setSelectedRepos] = useState<Repo[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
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

        // 🔑 Normalize GitHub response
        const normalizedRepos: Repo[] = res.data.map((repo: any) => ({
          repoId: repo.id, // ✅ correct unique key
          name: repo.name,
          fullName: repo.full_name,
          private: repo.private,
          url: repo.html_url,
        }));

        setRepos(normalizedRepos);
      } catch (err) {
        console.error("Error fetching repos", err);
        setError("Failed to fetch GitHub repositories");
      } finally {
        setLoading(false);
      }
    };

    fetchRepos();
  }, [workspaceId, token]);

  const toggleRepo = (repo: Repo) => {
    setSelectedRepos((prev) =>
      prev.some((r) => r.repoId === repo.repoId)
        ? prev.filter((r) => r.repoId !== repo.repoId)
        : [...prev, repo]
    );
  };

  const saveSelectedRepos = async () => {
    try {
      await axios.post(
        `http://localhost:5000/api/github/link-repos/${workspaceId}`,
        { repos: selectedRepos },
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

  const filteredRepos = repos.filter((repo) => {
    const name = repo.name.toLowerCase();
    const fullName = (repo.fullName ?? "").toLowerCase();
    const search = searchTerm.toLowerCase();

    return name.includes(search) || fullName.includes(search);
  });

  return (
    <div className="repo-page">
      <div className="repo-panel">
        <h1>Choose a repository</h1>
        <p className="subtitle">Which app should we launch today?</p>

        <div className="repo-search">
          <input
            type="text"
            placeholder="Search repositories..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="repo-list">
          {filteredRepos.map((repo) => {
            const selected = selectedRepos.some(
              (r) => r.repoId === repo.repoId
            );

            return (
              <div
                key={repo.repoId} // ✅ unique + stable
                className={`repo-row 
                  ${selected ? "active" : ""} 
                  ${!repo.private ? "disabled" : ""}
                `}
                onClick={() => repo.private && toggleRepo(repo)}
              >
                <div className="repo-info">
                  <div className="repo-name">
                    {repo.name}
                    {repo.private ? (
                      <span className="lock">🔒</span>
                    ) : (
                      <span className="public-badge">Public</span>
                    )}
                  </div>

                  <div className="repo-desc">
                    {repo.fullName || "—"}
                  </div>
                </div>

                <div className="repo-arrow">›</div>
              </div>
            );
          })}

          {filteredRepos.length === 0 && (
            <p className="empty">No repositories found</p>
          )}
        </div>

        <div className="repo-footer">
          <button
            onClick={saveSelectedRepos}
            disabled={!selectedRepos.length}
          >
            Connect {selectedRepos.length} repositories
          </button>
        </div>
      </div>
    </div>
  );
}

export default SelectRepo;
