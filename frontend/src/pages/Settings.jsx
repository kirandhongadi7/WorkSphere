import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Settings = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div style={{ maxWidth: "600px" }}>
      <div className="mb-4">
        <h4 className="fw-bold mb-1">Settings</h4>
        <p className="text-muted small mb-0">Manage your account and preferences</p>
      </div>

      <div className="card border-0 shadow-sm">
        <div className="card-body p-4">
          <h6 className="fw-bold mb-3">Account Information</h6>

          <div className="mb-3">
            <label className="form-label small text-muted mb-1">Full Name</label>
            <input
              type="text"
              className="form-control bg-light"
              value={user?.name || ""}
              readOnly
            />
          </div>

          <div className="mb-4">
            <label className="form-label small text-muted mb-1">Email Address</label>
            <input
              type="email"
              className="form-control bg-light"
              value={user?.email || ""}
              readOnly
            />
          </div>

          <button
            type="button"
            className="btn btn-outline-danger btn-sm"
            onClick={handleLogout}
          >
            <i className="bi bi-box-arrow-right me-1"></i> Logout
          </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;
