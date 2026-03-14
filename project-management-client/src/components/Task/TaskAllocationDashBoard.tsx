import axios from "axios";
import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { Link } from "react-router-dom";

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
  //Display the AI result Data in UI
  const [AiResult, setAiResult] = useState<{
    skillDetected: string;
    bestMember: string;
    performanceScore: number;
    currentTaskLoad: number;
  } | null>(null);

  // state to manage the status of task counts
  const [taskStatusCount, setTaskStatusCount] = useState({
    activeTask: 0,
    completedTask: 0,
  });

  // state to manage the predictive days and complexity
  const [prediction, setPrediction] = useState<{
    predictiveDays: number;
    managerDeadline: number;
    feasibility: string;
    suggestedDays: number;
  } | null>(null);

  // state to manage the top performers data
  const [topPerformers, setTopPerformers] = useState<TopPerformer[]>([]);

  const [loading, setloading] = useState(true);

  const handleChangeInput = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;

    setCreateTask((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Update the Active Task and Completed Task count when component mounts or updates
  const fetchTaskStatusCount = async () => {
    const token = localStorage.getItem("userAuthToken");
    try {
      const response = await axios.get(
        `http://localhost:5000/api/task/status-count/${workspaceId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      // we return the Data in response as store in status object
      setTaskStatusCount(response.data.status);
    } catch (err: any) {
      console.error(
        "Failed to fetch task status count:",
        err.response?.data || err.message,
      );
    }
  };
  // fetch the task status fuction when component mounts when change a workspaceId
  useEffect(() => {
    if (workspaceId) {
      fetchTaskStatusCount();
    }
  }, [workspaceId]);

  // Function to handle the task creation and AI assigment throught API call
  const handlecreateTask = async () => {
    const token = localStorage.getItem("userAuthToken");

    try {
      const message = `/create task ${CreateTask.title} due ${CreateTask.dueDate} priority ${CreateTask.priority}`;
      if (!CreateTask.title || !CreateTask.dueDate) {
        alert("Title and Due Date are required");
        return;
      }
      const response = await axios.post(
        "http://localhost:5000/api/task/create",
        {
          message,
          workspaceId,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      console.log("Task created:", response.data);

      // update the AI result state to display in UI
      if (response.data.aiResult) {
        setAiResult(response.data.aiResult);
      }
      if (response.data.predictions) {
        setPrediction(response.data.predictions);
      }
      // Refresh the task status count without reloading the page
      await fetchTaskStatusCount();

      setCreateTask({
        title: "",
        priority: "medium",
        dueDate: "",
      });
    } catch (err: any) {
      console.error("Task creation failed:", err.response?.data || err.message);
    }
  };

  // Fetch workspace members count when component mounts or updates
  useEffect(() => {
    const fetchWorkspaceMembersCount = async () => {
      const token = localStorage.getItem("userAuthToken");

      try {
        const response = await axios.get(
          `http://localhost:5000/api/workspace/${workspaceId}/members/count`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        setWorkspaceMembersCount(response.data.membersCount);
      } catch (err) {
        console.error("Failed to fetch workspace members count:", err);
      } finally {
        setloading(false);
      }
    };

    if (workspaceId) {
      fetchWorkspaceMembersCount();
    }
  }, [workspaceId]);

  // Fetch top performers data when component mounts
  useEffect(() => {
    const fetchTopPerformers = async () => {
      const token = localStorage.getItem("userAuthToken");
      const response = await axios.get(
        "http://localhost:5000/api/user/top-performers",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      setTopPerformers(response.data.topPerformers);
    };
    fetchTopPerformers();
  }, []);

  if (loading) {
    return <p>Loading...</p>;
  }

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
          <li>Members</li>
          <li>Tasks</li>
          <li className="active">AI Task Assign</li>
          <li>Settings</li>
        </ul>
      </div>

      {/* Main Content */}
      <div className="sidebar-task-main-content">
        <h1>AI Task Allocation</h1>
        {/* Stats */}
        <div className="stats">
          <div className="card">
            <p>Total Members</p>
            <h2>{workspaceMembersCount}</h2>
          </div>
          <div className="card">
            <p>Active Tasks</p>
            <h2>{taskStatusCount.activeTask}</h2>
          </div>

          <div className="card">
            <p>Completed Tasks</p>
            <h2>{taskStatusCount.completedTask}</h2>
          </div>
        </div>

        {/* Task Create */}
        <div className="task-create">
          <h3>Create New Task</h3>

          <input
            type="text"
            name="title"
            placeholder="Enter task"
            value={CreateTask.title}
            onChange={handleChangeInput}
          />

          <div className="row">
            <select
              name="priority"
              value={CreateTask.priority}
              onChange={handleChangeInput}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>

            <input
              type="date"
              name="dueDate"
              value={CreateTask.dueDate}
              onChange={handleChangeInput}
            />
          </div>

          <button onClick={handlecreateTask}>Assign Task</button>
        </div>

        {/* AI Result */}
        <div className="ai-result">
          <h3>AI Assignment Result</h3>
          {AiResult ? (
            <ul>
              <li>
                Skill Detected: <b>{AiResult.skillDetected}</b>
              </li>
              <li>
                Best Member: <b>{AiResult.bestMember}</b>
              </li>
              <li>
                Performance Score: <b>{AiResult.performanceScore}</b>
              </li>
              <li>
                Current Task Load:{" "}
                <b>
                  {AiResult.currentTaskLoad} task
                  {AiResult.currentTaskLoad! > 1 ? "s" : ""}
                </b>
              </li>
              {prediction && (
                <>
                  <li>
                    Predicted Completion Time:{" "}
                    <b>{prediction.predictiveDays} days</b>
                  </li>

                  <li>
                    Manager Deadline:{" "}
                    <b>{Math.round(prediction.managerDeadline)} days</b>
                  </li>

                  {prediction.feasibility === "feasible" ? (
                    <li style={{ color: "green" }}>✔ Deadline is feasible</li>
                  ) : (
                    <li style={{ color: "red" }}>
                      ⚠ Deadline not feasible. Suggested:{" "}
                      {prediction.suggestedDays} days
                    </li>
                  )}
                </>
              )}
            </ul>
          ) : (
            <p>No task assigned yet.</p>
          )}
        </div>
      </div>

      {/* Right Panel */}
      <div className="right-panel">
        <h3>Top Performers</h3>

        {topPerformers.length === 0 ? (
          <p>No performers yet</p>
        ) : (
          topPerformers.map((user, index) => (
            <div className="user" key={user._id}>
              {/* Rank */}
              <span className="rank">#{index + 1}</span>

              {/* Avatar */}
              <img
                src={
                  user.avatar
                    ? `http://localhost:5000/uploads/avatars/${user.avatar}`
                    : "https://i.pravatar.cc/40"
                }
                alt={user.name}
                onError={(e) => {
                  e.currentTarget.src = "https://i.pravatar.cc/40";
                }}
              />

              {/* User Info */}
              <div>
                <p>{user.name}</p>
                <span>Score: {user.score}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default TaskAllocationDashBoard;
