import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { getStatusBadgeClass } from "../utils/statusBadge";

const ProjectView = () => {
  const { projects, tasks, fetchTasks, createProject } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const statusFilter = searchParams.get("status") || "";

  const updateStatusFilter = (value) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set("status", value);
    } else {
      next.delete("status");
    }
    setSearchParams(next);
  };

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const getProjectStatus = (projectId) => {
    const projTasks = tasks.filter((t) => t.project?._id === projectId);
    if (projTasks.length === 0) return "To Do";
    if (projTasks.every((t) => t.status === "Completed")) return "Completed";
    return "In Progress";
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await createProject({ name, description });
      setName("");
      setDescription("");
      setShowModal(false);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create project.");
    } finally {
      setSubmitting(false);
    }
  };

  const visibleProjects = projects.filter((p) => {
    if (!statusFilter) return true;
    return getProjectStatus(p._id) === statusFilter;
  });

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div className="d-flex align-items-center gap-3">
          <div>
            <h4 className="fw-bold mb-1">Projects</h4>
            <p className="text-muted small mb-0">
              Select a project to view and manage its tasks
            </p>
          </div>
          <select
            className="form-select form-select-sm bg-white"
            style={{ width: "auto" }}
            value={statusFilter}
            onChange={(e) => updateStatusFilter(e.target.value)}
            aria-label="Filter projects"
          >
            <option value="">All Statuses</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
            <option value="To Do">To Do</option>
          </select>
        </div>

        <button
          type="button"
          className="btn btn-primary btn-sm px-3 py-2"
          onClick={() => {
            setError("");
            setShowModal(true);
          }}
        >
          <i className="bi bi-plus-lg me-1"></i> New Project
        </button>
      </div>

      {visibleProjects.length === 0 ? (
        <div className="card border-0 shadow-sm">
          <div className="card-body text-center py-5 text-muted">
            <i className="bi bi-folder fs-1 d-block mb-2"></i>
            <p className="mb-0">No projects found. Click &quot;+ New Project&quot; to create one.</p>
          </div>
        </div>
      ) : (
        <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-3">
          {visibleProjects.map((proj) => {
            const projStatus = getProjectStatus(proj._id);
            const taskCount = tasks.filter((t) => t.project?._id === proj._id).length;

            return (
              <div className="col" key={proj._id}>
                <Link
                  to={`/projects/${proj._id}`}
                  className="text-decoration-none"
                >
                  <div className="card border-0 shadow-sm h-100">
                    <div className="card-body p-3 d-flex flex-column justify-content-between">
                      <div>
                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <span
                            className={`badge rounded-pill ${getStatusBadgeClass(
                              projStatus
                            )}`}
                          >
                            {projStatus}
                          </span>
                          <span className="small text-muted">
                            {taskCount} {taskCount === 1 ? "task" : "tasks"}
                          </span>
                        </div>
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
                  </div>
                </Link>
              </div>
            );
          })}
        </div>
      )}

      {/* Create New Project Modal */}
      {showModal && (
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
                    onClick={() => setShowModal(false)}
                  ></button>
                </div>
                <form onSubmit={handleCreateProject}>
                  <div className="modal-body">
                    {error && (
                      <div className="alert alert-danger py-2 small">{error}</div>
                    )}
                    <div className="mb-3">
                      <label className="form-label fw-medium">Project Name</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Enter Project Name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                      />
                    </div>
                    <div className="mb-0">
                      <label className="form-label fw-medium">
                        Project Description
                      </label>
                      <textarea
                        className="form-control"
                        rows="3"
                        placeholder="Enter Project Description"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                      ></textarea>
                    </div>
                  </div>
                  <div className="modal-footer">
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setShowModal(false)}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="btn btn-primary btn-sm"
                      disabled={submitting}
                    >
                      {submitting ? "Creating..." : "Create"}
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

export default ProjectView;
