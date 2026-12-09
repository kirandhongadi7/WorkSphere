import { useState, useEffect } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { useApp } from "../context/AppContext";

const TaskForm = () => {
  const { projects, teams, tags, users, createTask, createProject, createTag } = useApp();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preselectedProject = searchParams.get("project") || "";

  const [name, setName] = useState("");
  const [project, setProject] = useState(preselectedProject);
  const [team, setTeam] = useState("");
  const [owners, setOwners] = useState([]);
  const [selectedTags, setSelectedTags] = useState([]);
  const [dueDate, setDueDate] = useState("");
  const [timeToComplete, setTimeToComplete] = useState(1);
  const [priority, setPriority] = useState("Medium");
  const [status, setStatus] = useState("To Do");

  useEffect(() => {
    if (preselectedProject) {
      setProject(preselectedProject);
    }
  }, [preselectedProject]);

  const [newProjectName, setNewProjectName] = useState("");
  const [newTagName, setNewTagName] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const toggleOwner = (userId) => {
    setOwners((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
    );
  };

  const toggleTag = (tagName) => {
    setSelectedTags((prev) =>
      prev.includes(tagName)
        ? prev.filter((t) => t !== tagName)
        : [...prev, tagName]
    );
  };

  const handleQuickAddProject = async () => {
    if (!newProjectName.trim()) return;
    try {
      const created = await createProject({ name: newProjectName.trim() });
      setProject(created._id);
      setNewProjectName("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add project.");
    }
  };

  const handleQuickAddTag = async () => {
    if (!newTagName.trim()) return;
    try {
      const created = await createTag({ name: newTagName.trim() });
      setSelectedTags((prev) => [...prev, created.name]);
      setNewTagName("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add tag.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (owners.length === 0) {
      setError("Please select at least one owner.");
      return;
    }

    setSubmitting(true);
    try {
      await createTask({
        name,
        project,
        team,
        owners,
        tags: selectedTags,
        dueDate: dueDate || undefined,
        timeToComplete: Number(timeToComplete),
        priority,
        status,
      });
      navigate("/tasks");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create task.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: "720px" }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="fw-bold mb-1">Create New Task</h4>
          <p className="text-muted small mb-0">Add a task to your workspace</p>
        </div>
        <Link to="/tasks" className="btn btn-outline-secondary btn-sm">
          Back to Tasks
        </Link>
      </div>

      <div className="card border-0 shadow-sm">
        <div className="card-body p-4">
          {error && (
            <div className="alert alert-danger py-2 small" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label fw-medium">Task Name</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g., Design Wireframes"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="row g-3 mb-3">
              <div className="col-md-6">
                <label className="form-label fw-medium">Project Name</label>
                <select
                  className="form-select"
                  value={project}
                  onChange={(e) => setProject(e.target.value)}
                  required
                >
                  <option value="">Select Project</option>
                  {projects.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.name}
                    </option>
                  ))}
                </select>
                <div className="input-group input-group-sm mt-2">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Or quick-add project..."
                    value={newProjectName}
                    onChange={(e) => setNewProjectName(e.target.value)}
                  />
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={handleQuickAddProject}
                  >
                    Add
                  </button>
                </div>
              </div>

              <div className="col-md-6">
                <label className="form-label fw-medium">Team</label>
                <select
                  className="form-select"
                  value={team}
                  onChange={(e) => setTeam(e.target.value)}
                  required
                >
                  <option value="">Select Team</option>
                  {teams.map((t) => (
                    <option key={t._id} value={t._id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label fw-medium">Owners (Team Members)</label>
              <div
                className="border rounded p-2 bg-light"
                style={{ maxHeight: "140px", overflowY: "auto" }}
              >
                {users.length === 0 ? (
                  <span className="text-muted small">No users available.</span>
                ) : (
                  users.map((u) => (
                    <div className="form-check" key={u._id}>
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id={`owner-${u._id}`}
                        checked={owners.includes(u._id)}
                        onChange={() => toggleOwner(u._id)}
                      />
                      <label className="form-check-label" htmlFor={`owner-${u._id}`}>
                        {u.name} <span className="text-muted small">({u.email})</span>
                      </label>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label fw-medium">Tags</label>
              <div className="d-flex flex-wrap gap-2 mb-2">
                {tags.map((tg) => (
                  <div className="form-check form-check-inline m-0" key={tg._id}>
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id={`tag-${tg._id}`}
                      checked={selectedTags.includes(tg.name)}
                      onChange={() => toggleTag(tg.name)}
                    />
                    <label className="form-check-label" htmlFor={`tag-${tg._id}`}>
                      {tg.name}
                    </label>
                  </div>
                ))}
              </div>
              <div className="input-group input-group-sm" style={{ maxWidth: "280px" }}>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Add new tag..."
                  value={newTagName}
                  onChange={(e) => setNewTagName(e.target.value)}
                />
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={handleQuickAddTag}
                >
                  Add Tag
                </button>
              </div>
            </div>

            <div className="row g-3 mb-3">
              <div className="col-md-6">
                <label className="form-label fw-medium">Select Due Date</label>
                <input
                  type="date"
                  className="form-control"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label fw-medium">Estimated Time (Days)</label>
                <input
                  type="number"
                  className="form-control"
                  min="1"
                  value={timeToComplete}
                  onChange={(e) => setTimeToComplete(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="row g-3 mb-4">
              <div className="col-md-6">
                <label className="form-label fw-medium">Priority</label>
                <select
                  className="form-select"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>

              <div className="col-md-6">
                <label className="form-label fw-medium">Status</label>
                <select
                  className="form-select"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option value="To Do">To Do</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                  <option value="Blocked">Blocked</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting ? "Creating Task..." : "Create Task"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default TaskForm;
