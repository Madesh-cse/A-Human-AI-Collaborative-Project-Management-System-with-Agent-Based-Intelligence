import { useNotifications } from "../../context/NotificationContext";

const TaskPanel = () => {
  const { notifications } = useNotifications();

  return (
    <div className="task-panel">
      <h3>📝 Assigned Tasks</h3>

      {notifications.length === 0 && (
        <p className="empty">No tasks assigned</p>
      )}

      {notifications.map((task) => (
        <div key={task.id} className="task-card">
          <h4>{task.title}</h4>
          {task.description && <p>{task.description}</p>}
          <span>{new Date(task.createdAt).toLocaleString()}</span>
        </div>
      ))}
    </div>
  );
};

export default TaskPanel;
