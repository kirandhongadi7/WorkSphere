import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axiosInstance from "../api/axiosInstance";
import { useApp } from "../context/AppContext";
import { AVATAR_COLORS, getInitials } from "../components/AvatarGroup";

const TeamDetails = () => {
  const { id } = useParams();
  const { teams, tasks, users, addTeamMember } = useApp();

  const teamFromContext = teams.find((t) => t._id === id) || null;

  const [team, setTeam] = useState(teamFromContext);
  const [loading, setLoading] = useState(!teamFromContext);
  const [error, setError] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [modalError, setModalError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (teamFromContext && !team) {
      setTeam(teamFromContext);
      setLoading(false);
    }
  }, [teamFromContext, team]);

  useEffect(() => {
    const fetchTeam = async () => {
      try {
        const res = await axiosInstance.get(`/teams/${id}`);
        setTeam(res.data);
        setError("");
      } catch (err) {
        if (teamFromContext) {
          setTeam(teamFromContext);
        } else {
          setError(err.response?.data?.message || "Failed to load team details.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchTeam();
  }, [id, teamFromContext]);

  // Combine explicit team members and task owners for this team
  const memberMap = new Map();
  if (Array.isArray(team?.members)) {
    team.members.forEach((m) => {
      if (m?._id && !memberMap.has(m._id)) memberMap.set(m._id, m);
    });
  }
  tasks.forEach((task) => {
    if (task.team?._id === id && Array.isArray(task.owners)) {
      task.owners.forEach((o) => {
        if (o?._id && !memberMap.has(o._id)) memberMap.set(o._id, o);
      });
    }
  });

  const members = Array.from(memberMap.values());
  const memberIds = new Set(members.map((m) => m._id));
  const availableUsers = users.filter((u) => !memberIds.has(u._id));

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!selectedUserId) return;
    setModalError("");
    setSubmitting(true);

    try {
      const updated = await addTeamMember(id, selectedUserId);
      setTeam(updated);
      setSelectedUserId("");
      setShowModal(false);
    } catch (err) {
      if (err.response?.status === 404) {
        setModalError(
          "Backend endpoint /teams/:id/members returned 404. Please redeploy the backend to Vercel."
        );
      } else {
        setModalError(err.response?.data?.message || "Failed to add member.");
      }
    } finally {
      setSubmitting(false);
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

  if (error || !team) {
    return (
      <div className="alert alert-danger">
        {error || "Team not found."}{" "}
        <Link to="/teams" className="alert-link">
          Back to Teams
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-3">
        <Link
          to="/teams"
          className="text-decoration-none text-primary fw-medium small"
        >
          <i className="bi bi-arrow-left me-1"></i> Back to Teams
        </Link>
      </div>

      <h3 className="fw-bold text-dark mb-1">{team.name}</h3>
      {team.description && (
        <p className="text-muted small mb-4">{team.description}</p>
      )}

      <div className="mt-4">
        <div className="text-uppercase text-muted fw-semibold small mb-3">
          Members
        </div>

        {members.length === 0 ? (
          <p className="text-muted small mb-3">No members in this team yet.</p>
        ) : (
          <div className="d-flex flex-column gap-3 mb-4">
            {members.map((member, idx) => (
              <div className="d-flex align-items-center gap-3" key={member._id}>
                <span
                  className={`rounded-circle d-inline-flex align-items-center justify-content-center text-white fw-semibold ${
                    AVATAR_COLORS[idx % AVATAR_COLORS.length]
                  }`}
                  style={{ width: "34px", height: "34px", fontSize: "0.8rem" }}
                >
                  {getInitials(member.name)}
                </span>
                <span className="text-dark fw-medium">{member.name}</span>
              </div>
            ))}
          </div>
        )}

        <button
          type="button"
          className="btn btn-primary btn-sm text-nowrap px-3"
          onClick={() => {
            setModalError("");
            setSelectedUserId(availableUsers[0]?._id || "");
            setShowModal(true);
          }}
        >
          <i className="bi bi-plus-lg me-1"></i> Member
        </button>
      </div>

      {/* Add Member Modal */}
      {showModal && (
        <>
          <div className="modal fade show d-block" tabIndex="-1" role="dialog">
            <div className="modal-dialog modal-dialog-centered" role="document">
              <div className="modal-content border-0 shadow">
                <div className="modal-header">
                  <h5 className="modal-title fw-bold">Add New Member</h5>
                  <button
                    type="button"
                    className="btn-close"
                    aria-label="Close"
                    onClick={() => setShowModal(false)}
                  ></button>
                </div>
                <form onSubmit={handleAddMember}>
                  <div className="modal-body">
                    {modalError && (
                      <div className="alert alert-danger py-2 small">
                        {modalError}
                      </div>
                    )}
                    {availableUsers.length === 0 ? (
                      <p className="text-muted small mb-0">
                        All registered users are already members of this team.
                      </p>
                    ) : (
                      <div className="mb-0">
                        <label className="form-label fw-medium">
                          Select Member
                        </label>
                        <select
                          className="form-select"
                          value={selectedUserId}
                          onChange={(e) => setSelectedUserId(e.target.value)}
                          required
                        >
                          {availableUsers.map((u) => (
                            <option key={u._id} value={u._id}>
                              {u.name} ({u.email})
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>
                  <div className="modal-footer">
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setShowModal(false)}
                    >
                      Cancel
                    </button>
                    {availableUsers.length > 0 && (
                      <button
                        type="submit"
                        className="btn btn-primary btn-sm"
                        disabled={submitting}
                      >
                        {submitting ? "Adding..." : "Add"}
                      </button>
                    )}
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

export default TeamDetails;
