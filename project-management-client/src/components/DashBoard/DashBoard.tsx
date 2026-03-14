import axios from "axios";
import { useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import { getSocket } from "../../Socket/Socket";
import TaskGrowthChart from "../Task/TaskGraph";

interface Commit {
  author: string;
  message: string;
  filesChanged: string[];
  repo: string;
  date: string;
}

interface Repo {
  name: string;
  fullName: string;
}

interface Task {
  _id: string;
  title: string;
  status: string;
}

interface User {
  _id: string;
  name: string;
}

interface ALlTaskDeatils {
  _id: string;
  title: string;
  status: string;
  dueDate: string;
  assignedTo: User;
  createdBy: User;
}

const Dashboard = () => {
  const { workspaceId } = useParams<{ workspaceId: string }>();

  // state varaible to management the commits and commits count
  const [commits, setCommits] = useState<Commit[]>([]);
  const [commitCount, setCommitCount] = useState(0);

  // state variable to fetch the task
  const [tasks, setTasks] = useState<ALlTaskDeatils[]>([]);

  // state variable to manage the task status
  const [TaskStatus, setTaskStatus] = useState<Task[]>([]);

  const token = localStorage.getItem("userAuthToken");

  const [currentPage, setCurrentPage] = useState(1);
  const commitsPerPage = 3;

  const indexOfLastCommit = currentPage * commitsPerPage;
  const indexOfFirstCommit = indexOfLastCommit - commitsPerPage;

  const currentCommits = commits.slice(indexOfFirstCommit, indexOfLastCommit);

  const totalPages = Math.ceil(commits.length / commitsPerPage);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const repoRes = await axios.get<Repo[]>(
          `http://localhost:5000/api/github/linked-repos/${workspaceId}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );

        let allCommits: Commit[] = [];

        for (const repo of repoRes.data) {
          const [owner] = repo.fullName.split("/");
          const commitRes = await axios.get(
            `http://localhost:5000/api/github/commits/${workspaceId}/${owner}/${repo.name}`,
            {
              headers: { Authorization: `Bearer ${token}` },
            },
          );

          const mappedCommits = commitRes.data.map((c: any) => ({
            author: c.commit.author.name,
            message: c.commit.message,
            filesChanged: [],
            repo: repo.name,
            date: c.commit.author.date,
          }));

          allCommits = [...allCommits, ...mappedCommits];
        }
        setCommits(allCommits);
        const today = new Date().toDateString();
        const todayCount = allCommits.filter(
          (c) => new Date(c.date).toDateString() === today,
        ).length;
        setCommitCount(todayCount);
      } catch (err) {
        console.error("Dashboard fetch error", err);
      }
    };
    if (workspaceId) fetchDashboard();
  }, [workspaceId, token]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;
    socket.on("dashboard:new-commit", (data: Commit) => {
      setCommits((prev) => [data, ...prev]);
      const today = new Date().toDateString();
      if (new Date(data.date).toDateString() === today) {
        setCommitCount((prev) => prev + 1);
      }
    });
    return () => {
      socket.off("dashboard:new-commit");
    };
  }, []);

  // fetch the FilteredStatus from the server
  useEffect(() => {
    const fetchFilteredStatus = async () => {
      try {
        const statusReponse = await axios.get(
          `http://localhost:5000/api/task/filteredStatus/${workspaceId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );
        setTaskStatus(statusReponse.data.tasks);
      } catch (err: any) {
        console.log("Error Fetching Task", err);
      }
    };
    fetchFilteredStatus();
  }, [workspaceId]);

  // Fetch all the task from the db
  useEffect(() => {
    const fetchWorkspaceTasks = async () => {
      try {
        const res = await axios.get(
          `http://localhost:5000/api/task/assigendTask/${workspaceId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        setTasks(res.data.tasks);
      } catch (error) {
        console.error("Failed to fetch tasks", error);
      }
    };

    fetchWorkspaceTasks();
  }, [workspaceId]);

  return (
    <div className="dashboard">
      <div className="dashboard-navbar">
        <div className="logo">AI PM</div>
        <div className="dashboard-nav-links">
          <span className="active">Dashboard</span>
          <span>Tasks</span>
          <span>Code Insights</span>
          <span>Analytics</span>
        </div>
        <div className="nav-right">
          <img src="https://i.pravatar.cc/35?img=5" />
          <img src="https://i.pravatar.cc/35?img=6" />
          <span className="icon">🔔</span>
        </div>
      </div>
      <div className="dashboard-content">
        <div className="dashboard-commit-section">
          <h2>Commit Activity</h2>
          {currentCommits.length === 0 ? (
            <p>No commits yet</p>
          ) : (
            currentCommits.map((commit, index) => (
              <div className="dashboard-commit-card" key={index}>
                <p>
                  <b>{commit.author}</b> pushed a commit to {commit.repo}
                </p>
                <ul>
                  <li>✔ {commit.message}</li>
                  {commit.filesChanged?.map((file, i) => (
                    <li key={i}>📂 {file}</li>
                  ))}
                </ul>
              </div>
            ))
          )}

          {totalPages > 1 && (
            <div className="pagination">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((prev) => prev - 1)}
              >
                Prev
              </button>
              <span>
                Page {currentPage} of {totalPages}
              </span>
              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((prev) => prev + 1)}
              >
                Next
              </button>
            </div>
          )}

          <div className="dashboard-linked-tasks">
            <h3>Linked Tasks</h3>
            {TaskStatus.map((task) => (
              <div className="dashboard-task" key={task._id}>
                <span>{task.title}</span>
                <span
                  style={{
                    marginLeft: "6px",
                    color: task.status === "completed" ? "#22c55e" : "#f59e0b",
                  }}
                >
                  {task.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="dashboard-middle-section">
            <TaskGrowthChart commits={commits} tasks={tasks} commitCount={commitCount}/>
          <div className="dashboard-card project-status">
            <h3>Project Status</h3>
            <div className="task-grid">
              {tasks.map((task) => (
                <div key={task._id} className={`status-task ${task.status}`}>
                  <div className="status-row">
                    <div className="task-info">
                      <p className="task-title">{task.title}</p>
                      <span className="assigned-user">
                        Assigned to: {task.assignedTo?.name}
                      </span>
                      <p className="task-due">
                        Due: {new Date(task.dueDate).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="task-meta">
                      <p className="created-by">
                        Created by: {task.createdBy?.name}
                      </p>
                      <span className={`status ${task.status}`}>
                        {task.status}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <p className="prediction">🛡 AI Prediction: On Track</p>
          </div>
        </div>
        <div className="dashboard-right-section">
          <div className="dashboard-card team">
            <h3>Team Performance</h3>
            <div className="member">
              <img src="https://i.pravatar.cc/35?img=1" />
              <span>Ravi</span>
              <span>34 commits</span>
            </div>
            <div className="member">
              <img src="https://i.pravatar.cc/35?img=2" />
              <span>Priya</span>
              <span>28 commits</span>
            </div>
            <div className="member">
              <img src="https://i.pravatar.cc/35?img=3" />
              <span>Arjun</span>
              <span>21 commits</span>
            </div>
          </div>
          <div className="stats">
            <div className="box">
              <h4>Commits Today</h4>
              <p>{commitCount}</p>
            </div>
            <div className="box">
              <h4>Open Bugs</h4>
              <p>3</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
