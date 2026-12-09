import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { getStatusBadgeClass } from "../utils/statusBadge";
import { formatDueDate, getDueDate } from "../utils/formatDate";

const TeamView = () => {
  const { teams, tasks, users, fetchTasks, createTeam } = useApp();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  const [filterOwner, setFilterOwner] = useState("");
  const [sortBy, setSortBy] = useState("status");

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleCreateTeam = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await createTeam({ name, description });
      setName("");
      setDescription("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create team.");
    }
  };

  const getTeamTasks = (teamId) => {
    const filtered = tasks.filter((t) => {
      const matchesTeam = t.team?._id === teamId;
      const matchesOwner =
        !filterOwner || t.owners?.some((o) => o.name === filterOwner);
      return matchesTeam && matchesOwner;
    });

    if (sortBy === "status") {
      return [...filtered].sort((a, b) => a.status.localeCompare(b.status));
    }
    if (sortBy === "dueAsc") {
      return [...filtered].sort(
        (a, b) => (getDueDate(a)?.getTime() || 0) - (getDueDate(b)?.getTime() || 0)
      );
    }
    return [...filtered].sort((a, b) => a.timeToComplete - b.timeToComplete);
  };

  return (
    <div>
      <div className="mb-4">
        <h4 className="fw-bold mb-1">Teams</h4>
        <p className="text-muted small mb-0">
          View tasks grouped by team and manage teams
        </p>
      </div>

      {/* Add Team & Filter/Sort Row */}
      <div className="row g-3 mb-4">
        <div className="col-lg-6">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <h6 className="fw-bold mb-3">Add New Team</h6>
              {error && (
                <div className="alert alert-danger py-2 small">{error}</div>
              )}
              <form onSubmit={handleCreateTeam} className="row g-2">
                <div className="col-sm-5">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Team name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="col-sm-5">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Description (optional)"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>
                <div className="col-sm-2">
                  <button type="submit" className="btn btn-primary btn-sm w-100">
                    Add
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <h6 className="fw-bold mb-3">Filter & Sort Tasks</h6>
              <div className="row g-2">
                <div className="col-sm-6">
                  <select
                    className="form-select form-select-sm"
                    value={filterOwner}
                    onChange={(e) => setFilterOwner(e.target.value)}
                  >
                    <option value="">All Owners</option>
                    {users.map((u) => (
                      <option key={u._id} value={u.name}>
                        {u.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-sm-6">
                  <select
                    className="form-select form-select-sm"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                  >
                    <option value="status">Sort by Status</option>
                    <option value="dueAsc">Sort by Due On</option>
                    <option value="days">Sort by Days to Complete</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Teams List */}
      <div className="row g-3">
        {teams.map((tm) => {
          const teamTasks = getTeamTasks(tm._id);

          return (
            <div className="col-12" key={tm._id}>
              <div className="card border-0 shadow-sm">
                <div className="card-header bg-white border-bottom d-flex justify-content-between align-items-center py-3">
                  <div>
                    <h5 className="fw-bold mb-0">{tm.name}</h5>
                    {tm.description && (
                      <small className="text-muted">{tm.description}</small>
                    )}
                  </div>
                  <span className="badge bg-light text-dark border">
                    {teamTasks.length} tasks
                  </span>
                </div>
                <div className="card-body p-0">
                  {teamTasks.length === 0 ? (
                    <p className="text-muted small p-3 mb-0">
                      No matching tasks assigned to this team.
                    </p>
                  ) : (
                    <div className="table-responsive">
                      <table className="table table-hover align-middle mb-0">
                        <thead className="table-light">
                          <tr>
                            <th>Task</th>
                            <th>Project</th>
                            <th>Owners</th>
                            <th>Due On</th>
                            <th>Days</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {teamTasks.map((t) => (
                            <tr key={t._id}>
                              <td>
                                <Link
                                  to={`/tasks/${t._id}`}
                                  className="fw-medium text-decoration-none text-dark"
                                >
                                  {t.name}
                                </Link>
                              </td>
                              <td>{t.project?.name || "-"}</td>
                              <td>
                                {t.owners?.map((o) => o.name).join(", ") || "-"}
                              </td>
                              <td className="text-nowrap">{formatDueDate(t)}</td>
                              <td>{t.timeToComplete} d</td>
                              <td>
                                <span
                                  className={`badge ${getStatusBadgeClass(t.status)}`}
                                >
                                  {t.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default TeamView;
