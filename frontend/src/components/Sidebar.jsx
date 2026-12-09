import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const navItems = [
  { to: "/tasks", label: "Tasks", icon: "bi-check2-square" },
  { to: "/tasks/new", label: "Create Task", icon: "bi-plus-circle" },
  { to: "/projects", label: "Projects", icon: "bi-folder" },
  { to: "/teams", label: "Teams", icon: "bi-people" },
  { to: "/reports", label: "Reports", icon: "bi-bar-chart" },
];

const SidebarContent = ({ onNavigate }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="d-flex flex-column h-100">
      <div className="d-flex align-items-center gap-2 pb-3 mb-3 border-bottom">
        <img src="/favicon.svg" alt="WorkSphere logo" width="28" height="28" />
        <span className="fs-5 fw-bold text-dark">WorkSphere</span>
      </div>

      <ul className="nav nav-pills flex-column gap-1 mb-auto">
        {navItems.map((item) => (
          <li className="nav-item" key={item.to}>
            <NavLink
              to={item.to}
              end={item.to === "/tasks"}
              onClick={onNavigate}
              className={({ isActive }) =>
                `nav-link d-flex align-items-center gap-2 ${isActive ? "active" : ""}`
              }
            >
              <i className={`bi ${item.icon}`}></i>
              <span>{item.label}</span>
            </NavLink>
          </li>
        ))}
      </ul>

      <div className="pt-3 mt-3 border-top">
        {user && (
          <div className="mb-3 px-1">
            <div className="fw-semibold text-dark text-truncate">{user.name}</div>
            <div className="small text-muted text-truncate">{user.email}</div>
          </div>
        )}
        <button
          type="button"
          onClick={handleLogout}
          className="btn btn-outline-danger btn-sm w-100 d-flex align-items-center justify-content-center gap-2"
        >
          <i className="bi bi-box-arrow-right"></i>
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
};

const Sidebar = () => {
  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="d-none d-md-flex flex-column bg-white border-end p-3 sidebar-desktop">
        <SidebarContent />
      </aside>

      {/* Mobile Offcanvas Sidebar */}
      <div
        className="offcanvas offcanvas-start d-md-none"
        tabIndex="-1"
        id="mobileSidebar"
        aria-labelledby="mobileSidebarLabel"
      >
        <div className="offcanvas-header border-bottom">
          <div className="d-flex align-items-center gap-2">
            <img src="/favicon.svg" alt="WorkSphere logo" width="24" height="24" />
            <h5 className="offcanvas-title fw-bold mb-0" id="mobileSidebarLabel">
              WorkSphere
            </h5>
          </div>
          <button
            type="button"
            className="btn-close"
            data-bs-dismiss="offcanvas"
            aria-label="Close"
          ></button>
        </div>
        <div className="offcanvas-body d-flex flex-column">
          <SidebarContent
            onNavigate={() => {
              const el = document.getElementById("mobileSidebar");
              if (el && window.bootstrap) {
                const instance = window.bootstrap.Offcanvas.getInstance(el);
                if (instance) instance.hide();
              }
            }}
          />
        </div>
      </div>
    </>
  );
};

export default Sidebar;
