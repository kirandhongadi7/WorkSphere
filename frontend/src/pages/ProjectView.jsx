import { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { getStatusBadgeClass } from "../utils/statusBadge";
import { formatDueDate, getDueDate } from "../utils/formatDate";

const ProjectView = () => {
  const { projects, tasks, tags, users, fetchTasks, createProject } = useApp();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  const [filterTag, setFilterTag] = useState("");
  const [filterOwner, setFilterOwner] = useState("");
  const [sortBy, setSortBy] = useState("newest");

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleCreateProject = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await createProject({ name, description });
      setName("");
      setDescription("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create project.");
    }
  };

  const filteredTasks = useMemo(() => {
    const filtered = tasks.filter((task) => {
      const matchesTag = !filterTag || task.tags?.includes(filterTag);
      const matchesOwner =
        !filterOwner || task.owners?.some((o) => o.name === filterOwner);
      return matchesTag && matchesOwner;
    });

    if (sortBy === "oldest") {
      return [...filtered].sort(
        (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
      );
    }
    if (sortBy === "dueAsc") {
      return [...filtered].sort((a, b) => {
        const da = getDueDate(a)?.getTime() || 0;
        const db = getDueDate(b)?.getTime() || 0;
        return da - db;
      });
    }
    return [...filtered].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );
  }, [tasks, filterTag, filterOwner, sortBy]);

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h4 className="fw-bold mb-1">Projects</h4>
          <p className="text-muted small mb-0">
            View tasks grouped by project and create new projects
          </p>
        </div>
      </div>

      {/* Create Project & Filters Row */}
      <div className="row g-3 mb-4">
        <div className="col-lg-6">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <h6 className="fw-bold mb-3">Add New Project</h6>
              {error && (
                <div className="alert alert-danger py-2 small">{error}</div>
              )}
              <form onSubmit={handleCreateProject} className="row g-2">
                <div className="col-sm-5">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Project name"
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
              <h6 className="fw-bold mb-3">Filter & Sort Tasks in Projects</h6>
              <div className="row g-2">
                <div className="col-sm-4">
                  <select
                    className="form-select form-select-sm"
                    value={filterTag}
                    onChange={(e) => setFilterTag(e.target.value)}
                  >
                    <option value="">All Tags</option>
                    {tags.map((tg) => (
                      <option key={tg._id} value={tg.name}>
                        {tg.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-sm-4">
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
                <div className="col-sm-4">
                  <select
                    className="form-select form-select-sm"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                  >
                    <option value="newest">Newest First</option>
                    <option value="oldest">Oldest First</option>
                    <option value="dueAsc">Due On (Earliest)</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Grouped by Project */}
      {projects.length === 0 ? (
        <div className="card border-0 shadow-sm">
          <div className="card-body text-center py-5 text-muted">
            No projects yet. Create a project above to get started.
          </div>
        </div>
      ) : (
        <div className="row g-3">
          {projects.map((proj) => {
            const projectTasks = filteredTasks.filter(
              (t) => t.project?._id === proj._id
            );

            return (
              <div className="col-12" key={proj._id}>
                <div className="card border-0 shadow-sm">
                  <div className="card-header bg-white border-bottom d-flex flex-wrap justify-content-between align-items-center gap-2 py-3">
                    <div>
                      <h5 className="fw-bold mb-0">{proj.name}</h5>
                      {proj.description && (
                        <small className="text-muted">{proj.description}</small>
                      )}
                    </div>
                    <div className="d-flex align-items-center gap-2">
                      <span className="badge bg-light text-dark border">
                        {projectTasks.length} tasks
                      </span>
                      <Link
                        to={`/tasks/new?project=${proj._id}`}
                        className="btn btn-primary btn-sm"
                      >
                        <i className="bi bi-plus-lg me-1"></i> New Task
                      </Link>
                    </div>
                  </div>
                  <div className="card-body p-0">
                    {projectTasks.length === 0 ? (
                      <p className="text-muted small p-3 mb-0">
                        No matching tasks in this project.
                      </p>
                    ) : (
                      <div className="table-responsive">
                        <table className="table table-hover align-middle mb-0">
                          <thead className="table-light">
                            <tr>
                              <th>TASKS</th>
                              <th>OWNER</th>
                              <th>TEAM</th>
                              <th>TAGS</th>
                              <th>DUE ON</th>
                              <th>STATUS</th>
                              <th></th>
                            </tr>
                          </thead>
                          <tbody>
                            {projectTasks.map((t) => (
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
                                  {t.owners?.map((o) => o.name).join(", ") || "-"}
                                </td>
                                <td>{t.team?.name || "-"}</td>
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
                                <td className="fw-medium text-nowrap">
                                  {formatDueDate(t)}
                                </td>
                                <td>
                                  <span
                                    className={`badge ${getStatusBadgeClass(t.status)}`}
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
      )}
    </div>
  );
};

export default ProjectView;
