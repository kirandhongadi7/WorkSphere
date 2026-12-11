import { useEffect, useState, useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { getStatusBadgeClass } from "../utils/statusBadge";
import { formatDueDate, getDueDate } from "../utils/formatDate";
import AvatarGroup from "../components/AvatarGroup";
import CreateTaskModal from "../components/CreateTaskModal";

const TaskList = () => {
  const {
    tasks,
    projects,
    teams,
    tags,
    users,
    loadingTasks,
    fetchTasks,
    createProject,
  } = useApp();

  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [showFilters, setShowFilters] = useState(false);
  const [showTaskModal, setShowTaskModal] = useState(false);

  const projectStatusFilter = searchParams.get("projectStatus") || "";

  // New Project modal state
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [newProjectName, setNewProjectName] = useState("");
  const [newProjectDesc, setNewProjectDesc] = useState("");
  const [projectError, setProjectError] = useState("");
  const [creatingProject, setCreatingProject] = useState(false);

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

  const hasActiveTaskFilters = Boolean(owner || team || tag || project || status);

  // Derive project status from its tasks
  const getProjectStatus = (projectId) => {
    const projTasks = tasks.filter((t) => t.project?._id === projectId);
    if (projTasks.length === 0) return "To Do";
    if (projTasks.every((t) => t.status === "Completed")) return "Completed";
    return "In Progress";
  };

  const filteredProjects = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return projects.filter((p) => {
      const projStatus = getProjectStatus(p._id);
      const matchesStatus = !projectStatusFilter || projStatus === projectStatusFilter;
      const matchesSearch =
        !query ||
        p.name.toLowerCase().includes(query) ||
        (p.description || "").toLowerCase().includes(query);
      return matchesStatus && matchesSearch;
    });
  }, [projects, tasks, projectStatusFilter, searchQuery]);

  const filteredAndSortedTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const filtered = tasks.filter((t) => {
      if (!query) return true;
      return (
        t.name.toLowerCase().includes(query) ||
        (t.project?.name || "").toLowerCase().includes(query) ||
        (t.team?.name || "").toLowerCase().includes(query)
      );
    });

    if (sortBy === "dueAsc") {
      return [...filtered].sort(
        (a, b) => (getDueDate(a)?.getTime() || 0) - (getDueDate(b)?.getTime() || 0)
      );
    }
    if (sortBy === "timeAsc") {
      return [...filtered].sort((a, b) => a.timeToComplete - b.timeToComplete);
    }
    if (sortBy === "timeDesc") {
      return [...filtered].sort((a, b) => b.timeToComplete - a.timeToComplete);
    }
    if (sortBy === "status") {
      return [...filtered].sort((a, b) => a.status.localeCompare(b.status));
    }
    return [...filtered].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );
  }, [tasks, searchQuery, sortBy]);

  const handleCreateProject = async (e) => {
    e.preventDefault();
    setProjectError("");
    setCreatingProject(true);
    try {
      await createProject({ name: newProjectName, description: newProjectDesc });
      setNewProjectName("");
      setNewProjectDesc("");
      setShowProjectModal(false);
    } catch (err) {
      setProjectError(err.response?.data?.message || "Failed to create project.");
    } finally {
      setCreatingProject(false);
    }
  };

  return (
    <div>
      {/* Top Search Bar */}
      <div className="mb-4">
        <div className="input-group bg-white rounded shadow-sm">
          <input
            type="text"
            className="form-control border-0 py-2"
            placeholder="Search projects or tasks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              type="button"
              className="btn btn-link text-muted text-decoration-none"
              onClick={() => setSearchQuery("")}
              title="Clear search"
            >
              <i className="bi bi-x-lg"></i>
            </button>
          )}
          <span className="input-group-text bg-light border-0 text-muted">
            <i className="bi bi-search"></i>
          </span>
        </div>
      </div>

      {/* Projects Section */}
      <section className="mb-5">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <div className="d-flex align-items-center gap-3">
            <h4 className="fw-bold mb-0">Projects</h4>
            <select
              className="form-select form-select-sm bg-white"
              style={{ width: "auto" }}
              value={projectStatusFilter}
              onChange={(e) => updateFilter("projectStatus", e.target.value)}
              aria-label="Filter projects by status"
            >
              <option value="">Filter</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
              <option value="To Do">To Do</option>
            </select>
          </div>
          <button
            type="button"
            className="btn btn-primary btn-sm px-3 py-2"
            onClick={() => {
              setProjectError("");
              setShowProjectModal(true);
            }}
          >
            <i className="bi bi-plus-lg me-1"></i> New Project
          </button>
        </div>

        {filteredProjects.length === 0 ? (
          <div className="card border-0 shadow-sm">
            <div className="card-body text-center py-4 text-muted small">
              No projects match your filter.
            </div>
          </div>
        ) : (
          <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-3">
            {filteredProjects.map((proj) => {
              const projStatus = getProjectStatus(proj._id);
              return (
                <div className="col" key={proj._id}>
                  <Link
                    to={`/projects/${proj._id}`}
                    className="text-decoration-none"
                  >
                    <div className="card border-0 shadow-sm h-100">
                      <div className="card-body p-3">
                        <span
                          className={`badge rounded-pill mb-2 ${getStatusBadgeClass(
                            projStatus
                          )}`}
                        >
                          {projStatus}
                        </span>
                        <h6 className="fw-bold text-dark mb-1">{proj.name}</h6>
                        <p
                          className="text-muted small mb-0"
                          style={{
                            display: "-webkit-box",
                            WebkitLineClamp: 3,
                            WebkitBoxOrient: "vertical",
                            overflow: "hidden",
                          }}
                        >
                          {proj.description || "No description provided."}
                        </p>
                      </div>
                    </div>
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* My Tasks Section */}
      <section>
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <div className="d-flex flex-wrap align-items-center gap-2">
            <h4 className="fw-bold mb-0 me-2">My Tasks</h4>
            <select
              className="form-select form-select-sm bg-white"
              style={{ width: "auto" }}
              value={status}
              onChange={(e) => updateFilter("status", e.target.value)}
              aria-label="Filter tasks by status"
            >
              <option value="">Filter</option>
              <option value="To Do">To Do</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
              <option value="Blocked">Blocked</option>
            </select>
            <button
              type="button"
              className={`btn btn-sm ${
                showFilters || hasActiveTaskFilters
                  ? "btn-outline-primary"
                  : "btn-outline-secondary"
              }`}
              onClick={() => setShowFilters((prev) => !prev)}
            >
              <i className="bi bi-sliders me-1"></i>
              {showFilters ? "Hide Filters" : "More Filters"}
            </button>
            {hasActiveTaskFilters && (
              <button
                type="button"
                className="btn btn-outline-danger btn-sm"
                onClick={clearFilters}
              >
                Clear
              </button>
            )}
          </div>

          <button
            type="button"
            className="btn btn-primary btn-sm px-3 py-2"
            onClick={() => setShowTaskModal(true)}
          >
            <i className="bi bi-plus-lg me-1"></i> New Task
          </button>
        </div>

        {/* Expandable URL-based Filters */}
        {(showFilters || hasActiveTaskFilters) && (
          <div className="card border-0 shadow-sm mb-3">
            <div className="card-body py-3">
              <div className="row g-2 align-items-end">
                <div className="col-6 col-md-2">
                  <label className="form-label small fw-medium mb-1">Project</label>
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
                  <label className="form-label small fw-medium mb-1">Team</label>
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
                  <label className="form-label small fw-medium mb-1">Owner</label>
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
                  <label className="form-label small fw-medium mb-1">Tag</label>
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
                  <label className="form-label small fw-medium mb-1">Status</label>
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
                  <label className="form-label small fw-medium mb-1">Sort By</label>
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
            </div>
          </div>
        )}

        {/* Task Cards Grid */}
        {loadingTasks ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          </div>
        ) : filteredAndSortedTasks.length === 0 ? (
          <div className="card border-0 shadow-sm">
            <div className="card-body text-center py-5 text-muted">
              <i className="bi bi-inbox fs-1 d-block mb-2"></i>
              <p className="mb-2">No tasks found.</p>
              <Link to="/tasks/new" className="btn btn-sm btn-primary">
                Create your first task
              </Link>
            </div>
          </div>
        ) : (
          <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-3">
            {filteredAndSortedTasks.map((t) => (
              <div className="col" key={t._id}>
                <Link to={`/tasks/${t._id}`} className="text-decoration-none">
                  <div className="card border-0 shadow-sm h-100">
                    <div className="card-body p-3 d-flex flex-column justify-content-between">
                      <div>
                        <span
                          className={`badge rounded-pill mb-2 ${getStatusBadgeClass(
                            t.status
                          )}`}
                        >
                          {t.status}
                        </span>
                        <h6 className="fw-bold text-dark mb-1">{t.name}</h6>
                        <p className="text-muted small mb-3">
                          Due on: {formatDueDate(t)}
                        </p>
                      </div>
                      <AvatarGroup
                        members={t.owners}
                        emptyText="Unassigned"
                        showSingleName={true}
                      />
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Create Task Modal */}
      <CreateTaskModal
        show={showTaskModal}
        onClose={() => setShowTaskModal(false)}
      />

      {/* New Project Modal */}
      {showProjectModal && (
        <>
          <div className="modal fade show d-block" tabIndex="-1" role="dialog">
            <div className="modal-dialog modal-dialog-centered" role="document">
              <div className="modal-content border-0 shadow">
                <div className="modal-header">
                  <h5 className="modal-title fw-bold">Create New Project</h5>
                  <button
                    type="button"
                    className="btn-close"
                    aria-label="Close"
                    onClick={() => setShowProjectModal(false)}
                  ></button>
                </div>
                <form onSubmit={handleCreateProject}>
                  <div className="modal-body">
                    {projectError && (
                      <div className="alert alert-danger py-2 small">
                        {projectError}
                      </div>
                    )}
                    <div className="mb-3">
                      <label className="form-label fw-medium">Project Name</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="e.g., Create Moodboard"
                        value={newProjectName}
                        onChange={(e) => setNewProjectName(e.target.value)}
                        required
                      />
                    </div>
                    <div className="mb-0">
                      <label className="form-label fw-medium">
                        Description (optional)
                      </label>
                      <textarea
                        className="form-control"
                        rows="3"
                        placeholder="Describe this project..."
                        value={newProjectDesc}
                        onChange={(e) => setNewProjectDesc(e.target.value)}
                      ></textarea>
                    </div>
                  </div>
                  <div className="modal-footer">
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setShowProjectModal(false)}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="btn btn-primary btn-sm"
                      disabled={creatingProject}
                    >
                      {creatingProject ? "Creating..." : "Create"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
          <div className="modal-backdrop fade show"></div>
        </>
      )}
    </div>
  );
};

export default TaskList;
