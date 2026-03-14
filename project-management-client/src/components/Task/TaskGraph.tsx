import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";

interface Commit {
  date: string;
}

interface Task {
  _id: string;
  status: string;
  updatedAt?: string;
}

interface Props {
  commits: Commit[];
  tasks: Task[];
  commitCount: number;
}

const TaskGrowthChart = ({ commits, tasks }: Props) => {

  // convert commits + completed tasks into chart data

  const commitMap: Record<string, number> = {};
  const taskMap: Record<string, number> = {};

  commits.forEach((c) => {
    const day = new Date(c.date).toLocaleDateString();

    if (!commitMap[day]) commitMap[day] = 0;
    commitMap[day]++;
  });

  tasks.forEach((t) => {
    if (t.status === "completed") {
      const day = new Date(t.updatedAt || "").toLocaleDateString();

      if (!taskMap[day]) taskMap[day] = 0;
      taskMap[day]++;
    }
  });

  const allDays = new Set([...Object.keys(commitMap), ...Object.keys(taskMap)]);

  const chartData = Array.from(allDays).map((day) => ({
    day,
    commits: commitMap[day] || 0,
    completedTasks: taskMap[day] || 0,
  }));

  return (
    <div className="dashboard-card">
      <h3>Project Growth</h3>

      <ResponsiveContainer width="100%" height={250}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />

          <XAxis dataKey="day" />
          <YAxis />
          <Tooltip />

          {/* commits line */}
          <Line
            type="monotone"
            dataKey="commits"
            stroke="#3b82f6"
            strokeWidth={3}
          />

          {/* completed tasks line */}
          <Line
            type="monotone"
            dataKey="completedTasks"
            stroke="#22c55e"
            strokeWidth={3}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default TaskGrowthChart;