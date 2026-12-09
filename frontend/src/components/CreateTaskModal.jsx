import { useState, useEffect } from "react";
import { useApp } from "../context/AppContext";

const CreateTaskModal = ({ show, onClose, defaultProjectId = "" }) => {
  const { projects, teams, tags, users, createTask, createTag } = useApp();

  const [name, setName] = useState("");
  const [project, setProject] = useState(defaultProjectId);
  const [team, setTeam] = useState("");
  const [owners, setOwners] = useState([]);
  const [selectedTags, setSelectedTags] = useState([]);
  const [dueDate, setDueDate] = useState("");
  const [timeToComplete, setTimeToComplete] = useState(1);
  const [priority, setPriority] = useState("Medium");
  const [status, setStatus] = useState("To Do");

  const [newTagName, setNewTagName] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (show) {
      setProject(defaultProjectId || "");
      setError("");
    }
  }, [show, defaultProjectId]);

  if (!show) return null;

  const selectedProjectObj = projects.find((p) => p._id === project);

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

  const resetAndClose = () => {
    setName("");
    setTeam("");
    setOwners([]);
    setSelectedTags([]);
    setDueDate("");
    setTimeToComplete(1);
    setPriority("Medium");
    setStatus("To Do");
    setError("");
    onClose();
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
      resetAndClose();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create task.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="modal fade show d-block" tabIndex="-1" role="dialog">
        <div className="modal-dialog modal-dialog-centered modal-lg" role="document">
          <div className="modal-content border-0 shadow">
            <div className="modal-header">
              <h5 className="modal-title fw-bold">
                Create New Task
                {selectedProjectObj ? ` | ${selectedProjectObj.name}` : ""}
              </h5>
              <button
                type="button"
                className="btn-close"
                aria-label="Close"
                onClick={resetAndClose}
              ></button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                {error && (
                  <div className="alert alert-danger py-2 small">{error}</div>
                )}

                <div className="mb-3">
                  <label className="form-label fw-medium">Select Project</label>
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
                </div>

                <div className="mb-3">
                  <label className="form-label fw-medium">Task Name</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Enter Task Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>

                <div className="row g-3 mb-3">
                  <div className="col-md-6">
                    <label className="form-label fw-medium">Select Team</label>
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
                    <label className="form-label fw-medium">
                      Estimated Time (Days)
                    </label>
                    <input
                      type="number"
                      className="form-control"
                      placeholder="Enter Time in Days"
                      min="1"
                      value={timeToComplete}
                      onChange={(e) => setTimeToComplete(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label fw-medium">Owners</label>
                  <div
                    className="border rounded p-2 bg-light"
                    style={{ maxHeight: "110px", overflowY: "auto" }}
                  >
                    {users.length === 0 ? (
                      <span className="text-muted small">No users available.</span>
                    ) : (
                      users.map((u) => (
                        <div className="form-check" key={u._id}>
                          <input
                            className="form-check-input"
                            type="checkbox"
                            id={`modal-owner-${u._id}`}
                            checked={owners.includes(u._id)}
                            onChange={() => toggleOwner(u._id)}
                          />
                          <label
                            className="form-check-label small"
                            htmlFor={`modal-owner-${u._id}`}
                          >
                            {u.name} ({u.email})
                          </label>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="row g-3">
                  <div className="col-md-8">
                    <label className="form-label fw-medium">Tags</label>
                    <div className="d-flex flex-wrap gap-2 mb-2">
                      {tags.map((tg) => (
                        <div className="form-check form-check-inline m-0" key={tg._id}>
                          <input
                            className="form-check-input"
                            type="checkbox"
                            id={`modal-tag-${tg._id}`}
                            checked={selectedTags.includes(tg.name)}
                            onChange={() => toggleTag(tg.name)}
                          />
                          <label
                            className="form-check-label small"
                            htmlFor={`modal-tag-${tg._id}`}
                          >
                            {tg.name}
                          </label>
                        </div>
                      ))}
                    </div>
                    <div className="input-group input-group-sm" style={{ maxWidth: "250px" }}>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Add tag..."
                        value={newTagName}
                        onChange={(e) => setNewTagName(e.target.value)}
                      />
                      <button
                        type="button"
                        className="btn btn-outline-secondary"
                        onClick={handleQuickAddTag}
                      >
                        Add
                      </button>
                    </div>
                  </div>

                  <div className="col-md-4">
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
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={resetAndClose}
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
  );
};

export default CreateTaskModal;
