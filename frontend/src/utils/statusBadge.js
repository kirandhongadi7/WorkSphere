export const getStatusBadgeClass = (status) => {
  switch (status) {
    case "Completed":
      return "bg-success-subtle text-success";
    case "In Progress":
      return "bg-warning-subtle text-warning-emphasis";
    case "Blocked":
      return "bg-danger-subtle text-danger";
    case "To Do":
    default:
      return "bg-secondary-subtle text-secondary";
  }
};

export const getPriorityBadgeClass = (priority) => {
  switch (priority) {
    case "High":
      return "bg-danger-subtle text-danger";
    case "Low":
      return "bg-secondary-subtle text-secondary";
    case "Medium":
    default:
      return "bg-primary-subtle text-primary";
  }
};
