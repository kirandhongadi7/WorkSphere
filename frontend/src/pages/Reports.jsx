import { useEffect, useState } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar, Pie } from "react-chartjs-2";
import axiosInstance from "../api/axiosInstance";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const CHART_COLORS = [
  "#0d6efd",
  "#198754",
  "#ffc107",
  "#dc3545",
  "#6f42c1",
  "#0dcaf0",
];

const Reports = () => {
  const [lastWeek, setLastWeek] = useState(null);
  const [pending, setPending] = useState(null);
  const [closed, setClosed] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const [lwRes, pendRes, closedRes] = await Promise.all([
          axiosInstance.get("/report/last-week"),
          axiosInstance.get("/report/pending"),
          axiosInstance.get("/report/closed-tasks"),
        ]);
        setLastWeek(lwRes.data);
        setPending(pendRes.data);
        setClosed(closedRes.data);
      } catch (error) {
        console.error("Failed to fetch reports:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, []);

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  const lastWeekChartData = {
    labels: Object.keys(lastWeek?.byDay || {}),
    datasets: [
      {
        label: "Tasks Completed",
        data: Object.values(lastWeek?.byDay || {}),
        backgroundColor: "#0d6efd",
      },
    ],
  };

  const pendingChartData = {
    labels: Object.keys(pending?.byProject || {}),
    datasets: [
      {
        label: "Pending Days",
        data: Object.values(pending?.byProject || {}),
        backgroundColor: "#ffc107",
      },
    ],
  };

  const closedByTeamData = {
    labels: Object.keys(closed?.byTeam || {}),
    datasets: [
      {
        label: "Closed Tasks",
        data: Object.values(closed?.byTeam || {}),
        backgroundColor: CHART_COLORS,
      },
    ],
  };

  const closedByOwnerData = {
    labels: Object.keys(closed?.byOwner || {}),
    datasets: [
      {
        label: "Closed Tasks",
        data: Object.values(closed?.byOwner || {}),
        backgroundColor: "#198754",
      },
    ],
  };

  const closedByProjectData = {
    labels: Object.keys(closed?.byProject || {}),
    datasets: [
      {
        label: "Closed Tasks",
        data: Object.values(closed?.byProject || {}),
        backgroundColor: "#6f42c1",
      },
    ],
  };

  return (
    <div>
      <div className="mb-4">
        <h4 className="fw-bold mb-1">Reports & Visualizations</h4>
        <p className="text-muted small mb-0">
          Track team productivity, pending workload, and completed tasks
        </p>
      </div>

      {/* Summary Cards */}
      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <div className="text-muted small">Total Work Done Last Week</div>
              <h3 className="fw-bold mt-1 mb-0">
                {lastWeek?.totalCompleted ?? 0} tasks
              </h3>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <div className="text-muted small">Total Days of Work Pending</div>
              <h3 className="fw-bold mt-1 mb-0">
                {pending?.totalPendingDays ?? 0} days
              </h3>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <div className="text-muted small">Total Closed Tasks</div>
              <h3 className="fw-bold mt-1 mb-0">
                {closed?.totalClosed ?? 0} tasks
              </h3>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="row g-3">
        <div className="col-lg-6">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <h6 className="fw-bold mb-3">Total Work Done Last Week</h6>
              <Bar data={lastWeekChartData} options={{ responsive: true }} />
            </div>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <h6 className="fw-bold mb-3">Pending Work Across Projects (Days)</h6>
              {Object.keys(pending?.byProject || {}).length === 0 ? (
                <p className="text-muted small">No pending tasks.</p>
              ) : (
                <Bar data={pendingChartData} options={{ responsive: true }} />
              )}
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <h6 className="fw-bold mb-3">Tasks Closed by Team</h6>
              {Object.keys(closed?.byTeam || {}).length === 0 ? (
                <p className="text-muted small">No closed tasks yet.</p>
              ) : (
                <Pie data={closedByTeamData} options={{ responsive: true }} />
              )}
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <h6 className="fw-bold mb-3">Tasks Closed by Owner</h6>
              {Object.keys(closed?.byOwner || {}).length === 0 ? (
                <p className="text-muted small">No closed tasks yet.</p>
              ) : (
                <Bar data={closedByOwnerData} options={{ responsive: true }} />
              )}
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <h6 className="fw-bold mb-3">Tasks Closed by Project</h6>
              {Object.keys(closed?.byProject || {}).length === 0 ? (
                <p className="text-muted small">No closed tasks yet.</p>
              ) : (
                <Bar data={closedByProjectData} options={{ responsive: true }} />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
