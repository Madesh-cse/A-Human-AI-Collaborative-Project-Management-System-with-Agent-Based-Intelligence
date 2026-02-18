import { useNotifications } from "../../context/NotificationContext";
import axios from "axios";
import { useState } from "react";

const TaskPanel = () => {
  const { notifications, removeNotification } = useNotifications();
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const updateStatus = async (taskId: string, status: string) => {
    try {
      setLoadingId(taskId);

      const token = localStorage.getItem("userAuthToken");

      const res = await axios.patch(
        `http://localhost:5000/api/task/${taskId}/status`,
        { status },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      // remove notification after action
      removeNotification(taskId);
    } catch (err) {
      console.error("Status update failed", err);
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className="task-panel">
      <div className="task-panel-header">
        <h3>📝 Assigned Tasks</h3>
        <span className="task-count">{notifications.length}</span>
      </div>

      <div className="task-list">
        {notifications.length === 0 && (
          <p className="empty">No tasks assigned</p>
        )}

        {notifications.map((task) => (
          <div key={task._id} className="task-card">
            <div className="task-title">{task.title}</div>

            {task.description && (
              <div className="task-desc">{task.description}</div>
            )}

            <div className="task-meta">
              <span>{new Date(task.createdAt).toLocaleString()}</span>
            </div>

            {/* 🔥 STATUS BUTTONS */}
            {task.status === "pending" && (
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
                  onClick={() => updateStatus(task._id, "rejected")}
                  className="reject-btn"
                >
                  Reject
                </button>
              </div>
            )}

            {task.status === "accepted" && (
              <div className="task-actions">
                <button
                  disabled={loadingId === task._id}
                  onClick={() => updateStatus(task._id, "in-progress")}
                >
                  Start
                </button>
              </div>
            )}

            {task.status === "in-progress" && (
              <div className="task-actions">
                <button
                  disabled={loadingId === task._id}
                  onClick={() => updateStatus(task._id, "completed")}
                >
                  Complete
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default TaskPanel;
