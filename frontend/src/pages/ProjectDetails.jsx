import { useEffect, useState, useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { getPriorityBadgeClass, getStatusBadgeClass } from "../utils/statusBadge";
import { formatDueDate, getDueDate } from "../utils/formatDate";
import AvatarGroup from "../components/AvatarGroup";
import CreateTaskModal from "../components/CreateTaskModal";

const PRIORITY_ORDER = { Low: 1, Medium: 2, High: 3 };

const ProjectDetails = () => {
  const { id } = useParams();
  const { projects, tasks, tags, users, fetchTasks } = useApp();

  const [sortBy, setSortBy] = useState("newest");
  const [filterOwner, setFilterOwner] = useState("");
  const [filterTag, setFilterTag] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [showTaskModal, setShowTaskModal] = useState(false);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const project = projects.find((p) => p._id === id);

  const projectTasks = useMemo(() => {
    const filtered = tasks.filter((t) => {
      if (t.project?._id !== id) return false;
      const matchesOwner =
        !filterOwner || t.owners?.some((o) => o.name === filterOwner);
      const matchesTag = !filterTag || t.tags?.includes(filterTag);
      const matchesStatus = !filterStatus || t.status === filterStatus;
      return matchesOwner && matchesTag && matchesStatus;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === "priorityLowHigh") {
        return (
          (PRIORITY_ORDER[a.priority || "Medium"] || 2) -
          (PRIORITY_ORDER[b.priority || "Medium"] || 2)
        );
      }
      if (sortBy === "priorityHighLow") {
        return (
          (PRIORITY_ORDER[b.priority || "Medium"] || 2) -
          (PRIORITY_ORDER[a.priority || "Medium"] || 2)
        );
      }
      const dueA = getDueDate(a)?.getTime() || 0;
      const dueB = getDueDate(b)?.getTime() || 0;
      if (sortBy === "oldest") {
        return dueA !== dueB
          ? dueA - dueB
          : new Date(a.createdAt) - new Date(b.createdAt);
      }
      return dueB !== dueA
        ? dueB - dueA
        : new Date(b.createdAt) - new Date(a.createdAt);
    });
  }, [tasks, id, filterOwner, filterTag, filterStatus, sortBy]);

  if (!project) {
    return (
      <div className="alert alert-warning">
        Project not found.{" "}
        <Link to="/projects" className="alert-link">
          Back to Projects
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-3">
        <Link
          to="/projects"
          className="text-decoration-none text-primary fw-medium small"
        >
          <i className="bi bi-arrow-left me-1"></i> Back to Projects
        </Link>
      </div>

      <div className="mb-4">
        <h3 className="fw-bold text-dark mb-1">{project.name}</h3>
        {project.description && (
          <p className="text-muted small mb-0">{project.description}</p>
        )}
      </div>

      {/* Sort Pills & Filters Row */}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div className="d-flex flex-wrap align-items-center gap-2">
          <span className="text-muted small me-1">Sort by:</span>
          {[
            { key: "priorityLowHigh", label: "Priority Low-High" },
            { key: "priorityHighLow", label: "Priority High-Low" },
            { key: "newest", label: "Newest First" },
            { key: "oldest", label: "Oldest First" },
          ].map((opt) => (
            <button
              key={opt.key}
              type="button"
              className={`btn btn-sm rounded-pill ${
                sortBy === opt.key ? "btn-dark" : "btn-outline-secondary"
              }`}
              onClick={() => setSortBy(opt.key)}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="d-flex flex-wrap align-items-center gap-2">
          <select
            className="form-select form-select-sm bg-white"
            style={{ width: "auto" }}
            value={filterOwner}
            onChange={(e) => setFilterOwner(e.target.value)}
            aria-label="Filter by owner"
          >
            <option value="">All Owners</option>
            {users.map((u) => (
              <option key={u._id} value={u.name}>
                {u.name}
              </option>
            ))}
          </select>

          <select
            className="form-select form-select-sm bg-white"
            style={{ width: "auto" }}
            value={filterTag}
            onChange={(e) => setFilterTag(e.target.value)}
            aria-label="Filter by tag"
          >
            <option value="">All Tags</option>
            {tags.map((tg) => (
              <option key={tg._id} value={tg.name}>
                {tg.name}
              </option>
            ))}
          </select>

          <select
            className="form-select form-select-sm bg-white"
            style={{ width: "auto" }}
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            aria-label="Filter by status"
          >
            <option value="">All Statuses</option>
            <option value="To Do">To Do</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
            <option value="Blocked">Blocked</option>
          </select>

          <button
            type="button"
            className="btn btn-primary btn-sm px-3"
            onClick={() => setShowTaskModal(true)}
          >
            <i className="bi bi-plus-lg me-1"></i> New Task
          </button>
        </div>
      </div>

      {/* Project Tasks Table */}
      <div className="card border-0 shadow-sm">
        <div className="card-body p-0">
          {projectTasks.length === 0 ? (
            <div className="text-center py-5 text-muted small">
              No tasks in this project match your filters.
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>TASKS</th>
                    <th>OWNER</th>
                    <th>PRIORITY</th>
                    <th>DUE ON</th>
                    <th>STATUS</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {projectTasks.map((t) => {
                    const priority = t.priority || "Medium";
                    return (
                      <tr key={t._id}>
                        <td>
                          <Link
                            to={`/tasks/${t._id}`}
                            className="fw-semibold text-decoration-none text-dark"
                          >
                            {t.name}
                          </Link>
                        </td>
                        <td>
                          <AvatarGroup
                            members={t.owners}
                            emptyText="-"
                            showSingleName={true}
                          />
                        </td>
                        <td>
                          <span
                            className={`badge rounded-pill ${getPriorityBadgeClass(
                              priority
                            )}`}
                          >
                            <i className="bi bi-flag me-1"></i>
                            {priority}
                          </span>
                        </td>
                        <td className="fw-medium text-nowrap">
                          {formatDueDate(t)}
                        </td>
                        <td>
                          <span
                            className={`badge rounded-pill ${getStatusBadgeClass(
                              t.status
                            )}`}
                          >
                            {t.status}
                          </span>
                        </td>
                        <td className="text-end">
                          <Link
                            to={`/tasks/${t._id}`}
                            className="text-secondary text-decoration-none"
                            title="View task details"
                          >
                            <i className="bi bi-arrow-right"></i>
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <CreateTaskModal
        show={showTaskModal}
        onClose={() => setShowTaskModal(false)}
        defaultProjectId={id}
      />
    </div>
  );
};

export default ProjectDetails;
