import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import axiosInstance from "../api/axiosInstance";
import { useApp } from "../context/AppContext";
import { getStatusBadgeClass } from "../utils/statusBadge";
import { formatDueDate, getDueDate, toInputDateValue } from "../utils/formatDate";

const TaskDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { updateTask, deleteTask } = useApp();

  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);

  const [editName, setEditName] = useState("");
  const [editDueDate, setEditDueDate] = useState("");
  const [editTime, setEditTime] = useState(1);
  const [editStatus, setEditStatus] = useState("To Do");

  useEffect(() => {
    const fetchSingleTask = async () => {
      try {
        const res = await axiosInstance.get(`/tasks/${id}`);
        setTask(res.data);
        setEditName(res.data.name);
        setEditDueDate(toInputDateValue(getDueDate(res.data)));
        setEditTime(res.data.timeToComplete);
        setEditStatus(res.data.status);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load task details.");
      } finally {
        setLoading(false);
      }
    };

    fetchSingleTask();
  }, [id]);

  const handleStatusChange = async (newStatus) => {
    try {
      const updated = await updateTask(id, { status: newStatus });
      setTask(updated);
      setEditStatus(updated.status);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update status.");
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    try {
      const updated = await updateTask(id, {
        name: editName,
        dueDate: editDueDate || undefined,
        timeToComplete: Number(editTime),
        status: editStatus,
      });
      setTask(updated);
      setEditing(false);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update task.");
    }
  };

  const handleDelete = async () => {
    try {
      await deleteTask(id);
      navigate("/tasks");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete task.");
    }
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (error || !task) {
    return (
      <div className="alert alert-danger">
        {error || "Task not found."}{" "}
        <Link to="/tasks" className="alert-link">
          Back to Tasks
        </Link>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: "760px" }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <Link to="/tasks" className="btn btn-outline-secondary btn-sm">
          <i className="bi bi-arrow-left me-1"></i> Back to Tasks
        </Link>
        <div className="d-flex gap-2">
          <button
            type="button"
            className="btn btn-outline-primary btn-sm"
            onClick={() => setEditing(!editing)}
          >
            <i className="bi bi-pencil me-1"></i> {editing ? "Cancel" : "Edit"}
          </button>
          <button
            type="button"
            className="btn btn-outline-danger btn-sm"
            onClick={handleDelete}
          >
            <i className="bi bi-trash me-1"></i> Delete
          </button>
        </div>
      </div>

      <div className="card border-0 shadow-sm">
        <div className="card-body p-4">
          {editing ? (
            <form onSubmit={handleSaveEdit}>
              <h5 className="fw-bold mb-3">Edit Task</h5>
              <div className="mb-3">
                <label className="form-label fw-medium">Task Name</label>
                <input
                  type="text"
                  className="form-control"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  required
                />
              </div>
              <div className="row g-3 mb-3">
                <div className="col-md-4">
                  <label className="form-label fw-medium">Due On</label>
                  <input
                    type="date"
                    className="form-control"
                    value={editDueDate}
                    onChange={(e) => setEditDueDate(e.target.value)}
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label fw-medium">Time to Complete (days)</label>
                  <input
                    type="number"
                    className="form-control"
                    min="1"
                    value={editTime}
                    onChange={(e) => setEditTime(e.target.value)}
                    required
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label fw-medium">Status</label>
                  <select
                    className="form-select"
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value)}
                  >
                    <option value="To Do">To Do</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                    <option value="Blocked">Blocked</option>
                  </select>
                </div>
              </div>
              <button type="submit" className="btn btn-primary btn-sm">
                Save Changes
              </button>
            </form>
          ) : (
            <>
              <div className="d-flex justify-content-between align-items-start mb-3">
                <h4 className="fw-bold mb-0">{task.name}</h4>
                <span className={`badge fs-6 ${getStatusBadgeClass(task.status)}`}>
                  {task.status}
                </span>
              </div>

              <div className="row g-3 mb-4">
                <div className="col-sm-6">
                  <div className="text-muted small">Project</div>
                  <div className="fw-medium">{task.project?.name || "-"}</div>
                </div>
                <div className="col-sm-6">
                  <div className="text-muted small">Team</div>
                  <div className="fw-medium">{task.team?.name || "-"}</div>
                </div>
                <div className="col-sm-6">
                  <div className="text-muted small">Owners</div>
                  <div className="fw-medium">
                    {task.owners?.map((o) => o.name).join(", ") || "-"}
                  </div>
                </div>
                <div className="col-sm-6">
                  <div className="text-muted small">Due On</div>
                  <div className="fw-medium">{formatDueDate(task)}</div>
                </div>
                <div className="col-sm-6">
                  <div className="text-muted small">Time to Complete</div>
                  <div className="fw-medium">{task.timeToComplete} days</div>
                </div>
                <div className="col-12">
                  <div className="text-muted small mb-1">Tags</div>
                  <div className="d-flex flex-wrap gap-1">
                    {task.tags && task.tags.length > 0 ? (
                      task.tags.map((tg) => (
                        <span key={tg} className="badge bg-light text-dark border">
                          {tg}
                        </span>
                      ))
                    ) : (
                      <span className="text-muted small">No tags</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="border-top pt-3">
                <label className="form-label small fw-medium text-muted">
                  Update Status
                </label>
                <div className="d-flex flex-wrap gap-2">
                  {["To Do", "In Progress", "Completed", "Blocked"].map((st) => (
                    <button
                      key={st}
                      type="button"
                      className={`btn btn-sm ${
                        task.status === st ? "btn-primary" : "btn-outline-secondary"
                      }`}
                      onClick={() => handleStatusChange(st)}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default TaskDetails;
