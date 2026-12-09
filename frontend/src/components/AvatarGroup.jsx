export const AVATAR_COLORS = [
  "bg-primary",
  "bg-success",
  "bg-warning text-dark",
  "bg-danger",
  "bg-info text-dark",
  "bg-secondary",
];

export const getInitials = (name = "") => {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || "?";
};

const AvatarGroup = ({ members = [], emptyText = "No members", showSingleName = false }) => {
  if (!members || members.length === 0) {
    return (
      <span className="text-muted small">
        <i className="bi bi-person me-1"></i> {emptyText}
      </span>
    );
  }

  if (showSingleName && members.length === 1) {
    const member = members[0];
    return (
      <div className="d-flex align-items-center gap-2">
        <span
          className="rounded-circle d-inline-flex align-items-center justify-content-center bg-warning text-dark fw-semibold"
          style={{ width: "28px", height: "28px", fontSize: "0.75rem" }}
        >
          {getInitials(member.name)}
        </span>
        <span className="small text-dark fw-medium">{member.name}</span>
      </div>
    );
  }

  const visible = members.slice(0, 3);
  const extra = members.length - visible.length;

  return (
    <div className="d-flex align-items-center">
      {visible.map((member, idx) => (
        <span
          key={member._id || member.name || idx}
          title={member.name}
          className={`rounded-circle d-inline-flex align-items-center justify-content-center text-white fw-semibold border border-2 border-white ${
            AVATAR_COLORS[idx % AVATAR_COLORS.length]
          }`}
          style={{
            width: "28px",
            height: "28px",
            fontSize: "0.72rem",
            marginLeft: idx === 0 ? "0" : "-8px",
          }}
        >
          {getInitials(member.name)}
        </span>
      ))}
      {extra > 0 && (
        <span
          className="rounded-circle d-inline-flex align-items-center justify-content-center bg-light text-dark fw-semibold border border-2 border-white"
          style={{
            width: "28px",
            height: "28px",
            fontSize: "0.72rem",
            marginLeft: "-8px",
          }}
        >
          +{extra}
        </span>
      )}
    </div>
  );
};

export default AvatarGroup;
