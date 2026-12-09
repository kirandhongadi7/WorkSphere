import { useEffect, useState, useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { getStatusBadgeClass } from "../utils/statusBadge";
import { formatDueDate, getDueDate } from "../utils/formatDate";

const TaskList = () => {
  const { tasks, projects, teams, tags, users, loadingTasks, fetchTasks } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const [sortBy, setSortBy] = useState("newest");

  const owner = searchParams.get("owner") || "";
  const team = searchParams.get("team") || "";
  const tag = searchParams.get("tags") || "";
  const project = searchParams.get("project") || "";
  const status = searchParams.get("status") || "";

  useEffect(() => {
    fetchTasks({ owner, team, tags: tag, project, status });
  }, [owner, team, tag, project, status, fetchTasks]);

  const updateFilter = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    setSearchParams(next);
  };

  const clearFilters = () => {
    setSearchParams({});
  };

  const sortedTasks = useMemo(() => {
    const copy = [...tasks];
    if (sortBy === "timeAsc") {
      return copy.sort((a, b) => a.timeToComplete - b.timeToComplete);
    }
    if (sortBy === "timeDesc") {
      return copy.sort((a, b) => b.timeToComplete - a.timeToComplete);
    }
    if (sortBy === "dueAsc") {
      return copy.sort(
        (a, b) => (getDueDate(a)?.getTime() || 0) - (getDueDate(b)?.getTime() || 0)
      );
    }
    if (sortBy === "status") {
      return copy.sort((a, b) => a.status.localeCompare(b.status));
    }
    return copy.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [tasks, sortBy]);

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h4 className="fw-bold mb-1">Tasks</h4>
          <p className="text-muted small mb-0">
            Filter, sort, and manage your team&apos;s tasks
          </p>
        </div>
        <Link to="/tasks/new" className="btn btn-primary">
          <i className="bi bi-plus-lg me-1"></i> New Task
        </Link>
      </div>

      {/* Filters Card */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body">
          <div className="row g-2 align-items-end">
            <div className="col-6 col-md-2">
              <label className="form-label small fw-medium">Project</label>
              <select
                className="form-select form-select-sm"
                value={project}
                onChange={(e) => updateFilter("project", e.target.value)}
              >
                <option value="">All Projects</option>
                {projects.map((p) => (
                  <option key={p._id} value={p.name}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-6 col-md-2">
              <label className="form-label small fw-medium">Team</label>
              <select
                className="form-select form-select-sm"
                value={team}
                onChange={(e) => updateFilter("team", e.target.value)}
              >
                <option value="">All Teams</option>
                {teams.map((t) => (
                  <option key={t._id} value={t.name}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-6 col-md-2">
              <label className="form-label small fw-medium">Owner</label>
              <select
                className="form-select form-select-sm"
                value={owner}
                onChange={(e) => updateFilter("owner", e.target.value)}
              >
                <option value="">All Owners</option>
                {users.map((u) => (
                  <option key={u._id} value={u.name}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-6 col-md-2">
              <label className="form-label small fw-medium">Tag</label>
              <select
                className="form-select form-select-sm"
                value={tag}
                onChange={(e) => updateFilter("tags", e.target.value)}
              >
                <option value="">All Tags</option>
                {tags.map((tg) => (
                  <option key={tg._id} value={tg.name}>
                    {tg.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-6 col-md-2">
              <label className="form-label small fw-medium">Status</label>
              <select
                className="form-select form-select-sm"
                value={status}
                onChange={(e) => updateFilter("status", e.target.value)}
              >
                <option value="">All Statuses</option>
                <option value="To Do">To Do</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
                <option value="Blocked">Blocked</option>
              </select>
            </div>

            <div className="col-6 col-md-2">
              <label className="form-label small fw-medium">Sort By</label>
              <select
                className="form-select form-select-sm"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="newest">Newest First</option>
                <option value="dueAsc">Due On (Earliest)</option>
                <option value="timeAsc">Days (Low to High)</option>
                <option value="timeDesc">Days (High to Low)</option>
                <option value="status">Status</option>
              </select>
            </div>
          </div>

          {(owner || team || tag || project || status) && (
            <div className="mt-3">
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm"
                onClick={clearFilters}
              >
                <i className="bi bi-x-circle me-1"></i> Clear Filters
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Task Table */}
      <div className="card border-0 shadow-sm">
        <div className="card-body p-0">
          {loadingTasks ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
            </div>
          ) : sortedTasks.length === 0 ? (
            <div className="text-center py-5 text-muted">
              <i className="bi bi-inbox fs-1 d-block mb-2"></i>
              <p className="mb-2">No tasks found.</p>
              <Link to="/tasks/new" className="btn btn-sm btn-primary">
                Create your first task
              </Link>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Task Name</th>
                    <th>Project</th>
                    <th>Team</th>
                    <th>Owners</th>
                    <th>Tags</th>
                    <th>Due On</th>
                    <th>Time (Days)</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedTasks.map((t) => (
                    <tr key={t._id}>
                      <td>
                        <Link
                          to={`/tasks/${t._id}`}
                          className="fw-semibold text-decoration-none text-dark"
                        >
                          {t.name}
                        </Link>
                      </td>
                      <td>{t.project?.name || "-"}</td>
                      <td>{t.team?.name || "-"}</td>
                      <td>
                        {t.owners?.map((o) => o.name).join(", ") || "-"}
                      </td>
                      <td>
                        <div className="d-flex flex-wrap gap-1">
                          {t.tags?.map((tg) => (
                            <span
                              key={tg}
                              className="badge bg-light text-dark border"
                            >
                              {tg}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="text-nowrap">{formatDueDate(t)}</td>
                      <td>{t.timeToComplete} d</td>
                      <td>
                        <span className={`badge ${getStatusBadgeClass(t.status)}`}>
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
};

export default TaskList;
