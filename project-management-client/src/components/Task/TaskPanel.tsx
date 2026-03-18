import { useNotifications } from "../../context/NotificationContext";
import axios from "axios";
import { useState } from "react";

const TaskPanel = () => {
  const { notifications, removeNotification } = useNotifications();
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [rejectingTaskId, setRejectingTaskId] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const formatDateTime = (date: string) => {
    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const updateStatus = async (
    taskId: string,
    status: string,
    rejectionReason?: string,
  ) => {
    try {
      setLoadingId(taskId);

      const token = localStorage.getItem("userAuthToken");

      await axios.patch(
        `http://localhost:5000/api/task/${taskId}/status`,
        {
          status,
          reason: rejectionReason,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      // Remove only if rejected (optional behavior)
      if (status === "rejected") {
        removeNotification(taskId);
      }

      setRejectingTaskId(null);
      setReason("");
    } catch (err) {
      console.error("Status update failed", err);
    } finally {
      setLoadingId(null);
    }
  };
  const assignedTasks = notifications.filter(
    (task) => task.status === "pending",
  );

  const myTasks = notifications.filter(
    (task) =>
      task.status === "accepted" ||
      task.status === "in-progress" ||
      task.status === "completed",
  );

  return (
    <div
      className="task-panel-container"
      style={{ display: "flex", gap: "20px" }}
    >
      <div className="task-panel" style={{ flex: 1 }}>
        <div className="task-panel-header">
          <h3>📝 Assigned Tasks</h3>
          <span className="task-count">{assignedTasks.length}</span>
        </div>
        <div className="task-list">
          {assignedTasks.length === 0 && (
            <p className="empty">No tasks assigned</p>
          )}

          {assignedTasks.map((task) => (
            <div key={task._id} className="task-card">
              <div className="task-title">{task.title}</div>

              {task.description && (
                <div className="task-desc">{task.description}</div>
              )}

              {/* Footer Row */}
              <div className="task-footer">
                {/* Buttons */}
                <div className="task-actions">
                  <button
                    disabled={loadingId === task._id}
                    onClick={() => updateStatus(task._id, "accepted")}
                    className="accept-btn"
                  >
                    Accept
                  </button>

                  <button
                    disabled={loadingId === task._id}
                    onClick={() => setRejectingTaskId(task._id)}
                    className="reject-btn"
                  >
                    Reject
                  </button>
                </div>

                {/* Meta */}
                <div className="task-meta">
                  <span>{new Date(task.createdAt).toLocaleString()}</span>
                  <span className="due-date">
                    ⏳ {formatDateTime(task.dueDate)}
                  </span>
                </div>
              </div>

              {/* Reject Input */}
              {rejectingTaskId === task._id && (
                <div className="reject-box">
                  <textarea
                    placeholder="Enter rejection reason..."
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                  />

                  <button
                    disabled={!reason.trim()}
                    onClick={() => updateStatus(task._id, "rejected", reason)}
                  >
                    Submit
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
      <div className="task-panel" style={{ flex: 1 }}>
        <div className="task-panel-header">
          <h3>📌 My Tasks</h3>
          <span className="task-count">{myTasks.length}</span>
        </div>

        <div className="task-list">
          {myTasks.length === 0 && <p className="empty">No active tasks</p>}

          {myTasks.map((task) => (
            <div key={task._id} className="task-card">
              <div className="task-title">{task.title}</div>

              {task.description && (
                <div className="task-desc">{task.description}</div>
              )}
              <div className="task-meta">
                <span className={`status-badge ${task.status}`}>
                  {task.status}
                </span>
                <span className="due-date">
                  ⏳ {formatDateTime(task.dueDate)}
                </span>
              </div>
              {task.status === "accepted" && (
                <button
                  className="task-btn start-btn"
                  disabled={loadingId === task._id}
                  onClick={() => updateStatus(task._id, "in-progress")}
                >
                  Start
                </button>
              )}

              {task.status === "in-progress" && (
                <button
                  className="task-btn complete-btn"
                  disabled={loadingId === task._id}
                  onClick={() => updateStatus(task._id, "completed")}
                >
                  Complete
                </button>
              )}

              {task.status === "completed" && (
                <div className="completed-label">✅ Completed</div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TaskPanel;
