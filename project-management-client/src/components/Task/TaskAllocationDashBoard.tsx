import axios from "axios";
import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";

interface TopPerformer {
  _id: string;
  name: string;
  avatar: string;
  score: number;
}

function TaskAllocationDashBoard() {
  const { workspaceId } = useParams();

  const [workspaceMembersCount, setWorkspaceMembersCount] = useState(0);

  const [CreateTask, setCreateTask] = useState({
    title: "",
    priority: "medium",
    dueDate: "",
  });

  const [AiResult, setAiResult] = useState<any>(null);
  const [prediction, setPrediction] = useState<any>(null);

  const [taskStatusCount, setTaskStatusCount] = useState({
    activeTask: 0,
    completedTask: 0,
  });

  const [topPerformers, setTopPerformers] = useState<TopPerformer[]>([]);
  const [loading, setloading] = useState(true);

  const handleChangeInput = (e: any) => {
    const { name, value } = e.target;
    setCreateTask((prev) => ({ ...prev, [name]: value }));
  };

  const fetchTaskStatusCount = async () => {
    const token = localStorage.getItem("userAuthToken");
    const res = await axios.get(
      `http://localhost:5000/api/task/status-count/${workspaceId}`,
      { headers: { Authorization: `Bearer ${token}` } },
    );
    setTaskStatusCount(res.data.status);
  };

  useEffect(() => {
    if (workspaceId) fetchTaskStatusCount();
  }, [workspaceId]);

  const handlecreateTask = async () => {
    const token = localStorage.getItem("userAuthToken");

    const message = `/create task ${CreateTask.title} due ${CreateTask.dueDate} priority ${CreateTask.priority}`;

    const res = await axios.post(
      "http://localhost:5000/api/task/create",
      { message, workspaceId },
      { headers: { Authorization: `Bearer ${token}` } },
    );

    setAiResult(res.data.aiResult);
    console.log(setAiResult);
    setPrediction(res.data.predictions);
    fetchTaskStatusCount();

    setCreateTask({ title: "", priority: "medium", dueDate: "" });
  };

  useEffect(() => {
    const fetchMembers = async () => {
      const token = localStorage.getItem("userAuthToken");
      const res = await axios.get(
        `http://localhost:5000/api/workspace/${workspaceId}/members/count`,
        { headers: { Authorization: `Bearer ${token}` } },
      );
      setWorkspaceMembersCount(res.data.membersCount);
      setloading(false);
    };
    fetchMembers();
  }, [workspaceId]);

  useEffect(() => {
    const fetchTop = async () => {
      const token = localStorage.getItem("userAuthToken");
      const res = await axios.get(
        "http://localhost:5000/api/user/top-performers",
        { headers: { Authorization: `Bearer ${token}` } },
      );
      setTopPerformers(res.data.topPerformers);
    };
    fetchTop();
  }, []);

  if (loading) return <div className="skeleton"></div>;

  return (
    <div className="ai-dashboard">
      {/* Sidebar */}
      <div className="sidebar-task">
        <h2 className="logo">Admin Panel</h2>
        <ul>
          <li>
            <Link to={`/workspace/${workspaceId}/admin-dashboard`}>
              Dashboard
            </Link>
          </li>
          <li className="active">AI Task Assign</li>
        </ul>
      </div>

      {/* Main */}
      <div className="main">
        <h1>🤖 AI Task Allocation</h1>

        {/* Stats */}
        <div className="stats">
          {[
            { label: "👥 Members", value: workspaceMembersCount },
            { label: "📌 Active", value: taskStatusCount.activeTask },
            { label: "✅ Done", value: taskStatusCount.completedTask },
          ].map((item, i) => (
            <motion.div
              key={i}
              className="card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <p>{item.label}</p>
              <h2>{item.value}</h2>
            </motion.div>
          ))}
        </div>

        {/* Create Task */}
        <div className="task-create">
          <h3>Create Task</h3>

          <input
            name="title"
            placeholder="Task..."
            value={CreateTask.title}
            onChange={handleChangeInput}
          />

          <div className="row">
            <select
              name="priority"
              value={CreateTask.priority}
              onChange={handleChangeInput}
            >
              <option>low</option>
              <option>medium</option>
              <option>high</option>
            </select>

            <input
              type="date"
              name="dueDate"
              value={CreateTask.dueDate}
              onChange={handleChangeInput}
            />
          </div>

          <button onClick={handlecreateTask}>Assign</button>
        </div>

        {/* AI Result */}
        {AiResult && (
          <motion.div
            className="ai-result highlight"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <h3>AI Insight</h3>

            <div className="ai-item">
              <span>🧠 Skill</span>
              <b>{AiResult.skillDetected}</b>
            </div>

            <div className="ai-item">
              <span>👤 Best Member</span>
              <b>{AiResult.bestMember}</b>
            </div>

            <div className="ai-item">
              <span>📊 Score</span>
              <b>{AiResult.performanceScore}</b>
            </div>

            {/* Progress */}
            <div className="progress">
              <div
                className="progress-bar"
                style={{ width: `${AiResult.currentTaskLoad * 20}%` }}
              ></div>
            </div>

            {/* Prediction */}
            {prediction && (
              <div
                className={`prediction ${
                  prediction.feasibility === "feasible"
                    ? "feasible"
                    : "not-feasible"
                }`}
              >
                {prediction.feasibility === "feasible"
                  ? "✅ Deadline feasible"
                  : `⚠ Suggested ${prediction.suggestedDate} days`}
              </div>
            )}
          </motion.div>
        )}
      </div>

      {/* Right Panel */}
      <div className="right-panel">
        <h3>Top Performers</h3>

        {topPerformers.map((user, i) => (
          <div className="user" key={user._id}>
            <span className="rank">
              {i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `#${i + 1}`}
            </span>
            <img
              src={
                user.avatar?.startsWith("http")
                  ? user.avatar
                  : `http://localhost:5000/uploads/avatars/${user.avatar}`
              }
              alt="avatar"
            />
            <div>
              <p>{user.name}</p>
              <span>{user.score}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default TaskAllocationDashBoard;
