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

  const commitMap: Record<string, number> = {};
  const taskMap: Record<string, number> = {};

  /* -------------------- COMMITS -------------------- */

  commits.forEach((c) => {
    const day = new Date(c.date).toISOString().slice(0, 10); // YYYY-MM-DD

    if (!commitMap[day]) commitMap[day] = 0;
    commitMap[day]++;
  });

  /* -------------------- TASKS -------------------- */

  tasks.forEach((t) => {
    if (t.status === "completed" && t.updatedAt) {
      const day = new Date(t.updatedAt).toISOString().slice(0, 10);

      if (!taskMap[day]) taskMap[day] = 0;
      taskMap[day]++;
    }
  });

  /* -------------------- MERGE DAYS -------------------- */

  const allDays = [...new Set([...Object.keys(commitMap), ...Object.keys(taskMap)])];

  /* -------------------- SORT DATES -------------------- */

  allDays.sort((a, b) => new Date(a).getTime() - new Date(b).getTime());

  /* -------------------- CREATE CHART DATA -------------------- */

  const chartData = allDays.map((day) => ({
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

          <XAxis
            dataKey="day"
            tickFormatter={(d) =>
              new Date(d).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
              })
            }
          />

          <YAxis />
          <Tooltip
            labelFormatter={(label) =>
              new Date(label).toLocaleDateString()
            }
          />

          {/* Commits Line */}
          <Line
            type="monotone"
            dataKey="commits"
            stroke="#3b82f6"
            strokeWidth={3}
            dot={{ r: 4 }}
          />

          {/* Completed Tasks Line */}
          <Line
            type="monotone"
            dataKey="completedTasks"
            stroke="#22c55e"
            strokeWidth={3}
            dot={{ r: 4 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default TaskGrowthChart;