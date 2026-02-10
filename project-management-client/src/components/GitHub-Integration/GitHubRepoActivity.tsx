import axios from "axios";
import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { getSocket } from "../../Socket/Socket";

interface Commit {
  sha: string;
  commit: {
    message: string;
    author: { name: string; date: string };
  };
}

interface LinkedRepo {
  name: string;
  fullName: string
  url: string;
}

type Tab = "commits" | "issues" | "pulls";

function GitHubRepoActivity() {
  // we need to get the workspaceid and repo from the params
  const { workspaceId, repo } = useParams<{
    workspaceId: string;
    repo: string;
  }>();
  const [commits, setcommits] = useState<Commit[]>([]);
  const [owner, setOwner] = useState<string>("");
  const [activeTab, setActiveTab] = useState<Tab>("commits");
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("userAuthToken");

  // fetch the repo owner
  useEffect(() => {
    const fetchOwner = async () => {
      try {
        const OwnerResponse = await axios.get<LinkedRepo[]>(
          `http://localhost:5000/api/github/linked-repos/${workspaceId}`,
          {
            headers: {
              Authorization: `Bearer ${token} `,
            },
          },
        );
        const foundrepo = OwnerResponse.data.find((r) => r.name === repo);
        if (!foundrepo) {
          return;
        }
        const [owner] = foundrepo.fullName.split("/");
        setOwner(owner);
      } catch (err: any) {
        console.log("Failed to get the repo name", err);
      }
    };
    fetchOwner();
  }, [workspaceId, repo, token]);

  // fetch the commit histroy from the server
  useEffect(() => {
    if (!owner) {
      return;
    }
    const fetchCommit = async () => {
      try {
        const [commitRes] = await Promise.all([
          axios.get(
            `http://localhost:5000/api/github/commits/${workspaceId}/${owner}/${repo}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            },
          ),
        ]);
        setcommits(commitRes.data);
      } catch (err: any) {
        console.log("Error handling repo activity", err);
      } finally {
        setLoading(false);
      }
    };
    fetchCommit();
  }, [workspaceId, owner, repo, token]);

  // using  webhook we are fetching a commit data
  useEffect(()=>{
    const socket = getSocket();

    socket?.on("github:new-commit", (commit)=>{
      if(commit.repo === repo){
        setcommits((prev)=> [commit, ...prev])
      }
    })
    return()=>{
      socket?.off("github:new-commit")
    }
  },[])

  if (loading) return <p>Loading repository activity...</p>;

  return (
  <div className="slack-layout">

      {/* LEFT SIDEBAR */}
      <aside className="slack-sidebar">
        <h3>Repositories</h3>
        <div className="repo-item active"># {repo}</div>
      </aside>

      {/* MAIN PANEL */}
      <main className="slack-main">

        {/* HEADER */}
        <header className="slack-header">
          <h2># {repo}</h2>
          <div className="tabs">
            <button
              className={activeTab === "commits" ? "active" : ""}
              onClick={() => setActiveTab("commits")}
            >
              Commits
            </button>
            <button
              className={activeTab === "issues" ? "active" : ""}
              onClick={() => setActiveTab("issues")}
            >
              Issues
            </button>
            <button
              className={activeTab === "pulls" ? "active" : ""}
              onClick={() => setActiveTab("pulls")}
            >
              Pull Requests
            </button>
          </div>
        </header>

        {/* FEED */}
        <section className="slack-feed">
          {activeTab === "commits" &&
            commits.map((c) => (
              <div key={c.sha} className="slack-message">
                <div className="avatar">{c.commit.author.name[0]}</div>
                <div className="content">
                  <div className="meta">
                    <b>{c.commit.author.name}</b>
                    <span>
                      {new Date(c.commit.author.date).toLocaleString()}
                    </span>
                  </div>
                  <p>{c.commit.message}</p>
                </div>
              </div>
            ))}

          {activeTab === "issues" && <p>issue</p>}

          {activeTab === "pulls" && <p>pulls</p>}
        </section>
      </main>
    </div>
  );
}

export default GitHubRepoActivity;
