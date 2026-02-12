import { useNotifications } from "../../context/NotificationContext";

const TaskPanel = () => {
  const { notifications } = useNotifications();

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
          <div key={task.id} className="task-card">
            <div className="task-title">{task.title}</div>

            {task.description && (
              <div className="task-desc">{task.description}</div>
            )}

            <div className="task-meta">
              <span>{new Date(task.createdAt).toLocaleString()}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TaskPanel;
