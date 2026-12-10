import Sidebar from "./Sidebar";

const Layout = ({ children }) => {
  return (
    <div className="d-flex min-vh-100 bg-light">
      <Sidebar />

      <div className="flex-grow-1 d-flex flex-column min-w-0">
        {/* Mobile Top Bar */}
        <header className="d-md-none bg-white border-bottom px-3 py-2 d-flex align-items-center justify-content-between">
          <div className="d-flex align-items-center gap-2">
            <img src="/favicon.svg" alt="WorkSphere logo" width="24" height="24" />
            <span className="fw-bold">WorkSphere</span>
          </div>
          <button
            className="btn btn-outline-secondary btn-sm"
            type="button"
            data-bs-toggle="offcanvas"
            data-bs-target="#mobileSidebar"
            aria-controls="mobileSidebar"
          >
            <i className="bi bi-list fs-5"></i>
          </button>
        </header>

        <main className="flex-grow-1 p-3 p-md-4 min-w-0">{children}</main>
      </div>
    </div>
  );
};

export default Layout;
