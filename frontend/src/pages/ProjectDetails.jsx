import { useEffect, useState, useMemo } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { getPriorityBadgeClass, getStatusBadgeClass } from "../utils/statusBadge";
import { formatDueDate, getDueDate } from "../utils/formatDate";
import AvatarGroup from "../components/AvatarGroup";
import CreateTaskModal from "../components/CreateTaskModal";

const PRIORITY_ORDER = { Low: 1, Medium: 2, High: 3 };

const ProjectDetails = () => {
  const { id } = useParams();
  const { projects, tasks, tags, users, fetchTasks } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const [showTaskModal, setShowTaskModal] = useState(false);

  const sortBy = searchParams.get("sort") || "newest";
  const filterOwner = searchParams.get("owner") || "";
  const filterTag = searchParams.get("tags") || "";
  const filterStatus = searchParams.get("status") || "";

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    setSearchParams(next);
  };

  const clearFilters = () => {
    const next = new URLSearchParams(searchParams);
    next.delete("owner");
    next.delete("tags");
    next.delete("status");
    setSearchParams(next);
  };

  useEffect(() => {
    fetchTasks({
      project: id,
      owner: filterOwner,
      tags: filterTag,
      status: filterStatus,
    });
  }, [id, filterOwner, filterTag, filterStatus, fetchTasks]);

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

      {/* Header */}
      <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-start gap-2 mb-4">
        <div>
          <h3 className="fw-bold text-dark mb-1">{project.name}</h3>
          {project.description && (
            <p className="text-muted small mb-0">{project.description}</p>
          )}
        </div>
        <button
          type="button"
          className="btn btn-primary btn-sm px-3 py-2 align-self-start"
          onClick={() => setShowTaskModal(true)}
        >
          <i className="bi bi-plus-lg me-1"></i> New Task
        </button>
      </div>

      {/* Sort Pills & Filters */}
      <div className="card border-0 shadow-sm mb-3">
        <div className="card-body p-3">
          <div className="d-flex flex-column flex-lg-row justify-content-between align-items-lg-center gap-3">
            <div className="d-flex flex-wrap align-items-center gap-2">
              <span className="text-muted small">Sort by:</span>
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
                  onClick={() => updateParam("sort", opt.key === "newest" ? "" : opt.key)}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="row g-2 align-items-center">
              <div className="col-12 col-sm-4 col-lg-auto">
                <select
                  className="form-select form-select-sm bg-white"
                  value={filterOwner}
                  onChange={(e) => updateParam("owner", e.target.value)}
                  aria-label="Filter by owner"
                >
                  <option value="">All Owners</option>
                  {users.map((u) => (
                    <option key={u._id} value={u.name}>
                      {u.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-6 col-sm-4 col-lg-auto">
                <select
                  className="form-select form-select-sm bg-white"
                  value={filterTag}
                  onChange={(e) => updateParam("tags", e.target.value)}
                  aria-label="Filter by tag"
                >
                  <option value="">All Tags</option>
                  {tags.map((tg) => (
                    <option key={tg._id} value={tg.name}>
                      {tg.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-6 col-sm-4 col-lg-auto">
                <select
                  className="form-select form-select-sm bg-white"
                  value={filterStatus}
                  onChange={(e) => updateParam("status", e.target.value)}
                  aria-label="Filter by status"
                >
                  <option value="">All Statuses</option>
                  <option value="To Do">To Do</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                  <option value="Blocked">Blocked</option>
                </select>
              </div>

              {(filterOwner || filterTag || filterStatus) && (
                <div className="col-12 col-lg-auto">
                  <button
                    type="button"
                    className="btn btn-outline-danger btn-sm"
                    onClick={clearFilters}
                  >
                    Clear
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {projectTasks.length === 0 ? (
        <div className="card border-0 shadow-sm">
          <div className="card-body text-center py-5 text-muted small">
            No tasks in this project match your filters.
          </div>
        </div>
      ) : (
        <>
          {/* Mobile Card List (no horizontal scroll) */}
          <div className="d-md-none d-flex flex-column gap-2">
            {projectTasks.map((t) => {
              const priority = t.priority || "Medium";
              return (
                <Link
                  key={t._id}
                  to={`/tasks/${t._id}`}
                  className="text-decoration-none"
                >
                  <div className="card border-0 shadow-sm">
                    <div className="card-body p-3">
                      <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                        <span className="fw-semibold text-dark">{t.name}</span>
                        <i className="bi bi-arrow-right text-secondary"></i>
                      </div>

                      <div className="d-flex flex-wrap gap-2 mb-2">
                        <span
                          className={`badge rounded-pill ${getStatusBadgeClass(
                            t.status
                          )}`}
                        >
                          {t.status}
                        </span>
                        <span
                          className={`badge rounded-pill ${getPriorityBadgeClass(
                            priority
                          )}`}
                        >
                          <i className="bi bi-flag me-1"></i>
                          {priority}
                        </span>
                      </div>

                      <div className="d-flex justify-content-between align-items-center pt-2 border-top">
                        <AvatarGroup
                          members={t.owners}
                          emptyText="-"
                          showSingleName={true}
                        />
                        <span className="small text-muted fw-medium">
                          Due: {formatDueDate(t)}
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Desktop Table */}
          <div className="card border-0 shadow-sm d-none d-md-block">
            <div className="card-body p-0">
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
            </div>
          </div>
        </>
      )}

      <CreateTaskModal
        show={showTaskModal}
        onClose={() => setShowTaskModal(false)}
        defaultProjectId={id}
      />
    </div>
  );
};

export default ProjectDetails;
