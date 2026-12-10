import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useApp } from "../context/AppContext";
import AvatarGroup from "../components/AvatarGroup";

const TeamView = () => {
  const { teams, tasks, users, fetchTasks, createTeam } = useApp();

  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const toggleMember = (userId) => {
    setSelectedMembers((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
    );
  };

  const handleCreateTeam = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await createTeam({ name, description, members: selectedMembers });
      setName("");
      setDescription("");
      setSelectedMembers([]);
      setShowModal(false);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create team.");
    } finally {
      setSubmitting(false);
    }
  };

  // Combine explicitly added team members and task owners for this team
  const getTeamMembers = (team) => {
    const memberMap = new Map();
    if (Array.isArray(team.members)) {
      team.members.forEach((member) => {
        if (member?._id && !memberMap.has(member._id)) {
          memberMap.set(member._id, member);
        }
      });
    }
    tasks.forEach((task) => {
      if (task.team?._id === team._id && Array.isArray(task.owners)) {
        task.owners.forEach((owner) => {
          if (owner?._id && !memberMap.has(owner._id)) {
            memberMap.set(owner._id, owner);
          }
        });
      }
    });
    return Array.from(memberMap.values());
  };

  return (
    <div>
      {/* Header */}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h4 className="fw-bold mb-1">Teams</h4>
          <p className="text-muted small mb-0">
            View and manage teams in your workspace
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary btn-sm text-nowrap flex-shrink-0 px-3"
          onClick={() => {
            setError("");
            setShowModal(true);
          }}
        >
          <i className="bi bi-plus-lg me-1"></i> New Team
        </button>
      </div>

      {/* Teams Grid */}
      {teams.length === 0 ? (
        <div className="card border-0 shadow-sm">
          <div className="card-body text-center py-5 text-muted">
            <i className="bi bi-people fs-1 d-block mb-2"></i>
            <p className="mb-0">No teams yet. Click &quot;+ New Team&quot; to add one.</p>
          </div>
        </div>
      ) : (
        <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-3">
          {teams.map((tm) => {
            const members = getTeamMembers(tm);

            return (
              <div className="col" key={tm._id}>
                <Link
                  to={`/teams/${tm._id}`}
                  className="text-decoration-none"
                >
                  <div className="card border-0 shadow-sm h-100">
                    <div className="card-body p-3">
                      <h6 className="fw-bold text-dark mb-1">{tm.name}</h6>
                      {tm.description && (
                        <p className="text-muted small mb-3">{tm.description}</p>
                      )}

                      <div className="d-flex align-items-center mt-2">
                        <AvatarGroup
                          members={members}
                          emptyText="No members assigned yet"
                        />
                      </div>
                    </div>
                  </div>
                </Link>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Team Modal */}
      {showModal && (
        <>
          <div className="modal fade show d-block" tabIndex="-1" role="dialog">
            <div className="modal-dialog modal-dialog-centered" role="document">
              <div className="modal-content border-0 shadow">
                <div className="modal-header">
                  <h5 className="modal-title fw-bold">Create New Team</h5>
                  <button
                    type="button"
                    className="btn-close"
                    aria-label="Close"
                    onClick={() => setShowModal(false)}
                  ></button>
                </div>
                <form onSubmit={handleCreateTeam}>
                  <div className="modal-body">
                    {error && (
                      <div className="alert alert-danger py-2 small">{error}</div>
                    )}
                    <div className="mb-3">
                      <label className="form-label fw-medium">Team Name</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="e.g., Design Team"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                      />
                    </div>
                    <div className="mb-3">
                      <label className="form-label fw-medium">
                        Description (optional)
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="What does this team work on?"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                      />
                    </div>
                    <div className="mb-0">
                      <label className="form-label fw-medium">Add Members</label>
                      <div
                        className="border rounded p-2 bg-light"
                        style={{ maxHeight: "130px", overflowY: "auto" }}
                      >
                        {users.length === 0 ? (
                          <span className="text-muted small">
                            No registered users available.
                          </span>
                        ) : (
                          users.map((u) => (
                            <div className="form-check" key={u._id}>
                              <input
                                className="form-check-input"
                                type="checkbox"
                                id={`new-team-member-${u._id}`}
                                checked={selectedMembers.includes(u._id)}
                                onChange={() => toggleMember(u._id)}
                              />
                              <label
                                className="form-check-label small"
                                htmlFor={`new-team-member-${u._id}`}
                              >
                                {u.name} ({u.email})
                              </label>
                            </div>
                          ))
                        )}
                      </div>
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

export default TeamView;
