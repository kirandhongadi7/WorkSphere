export const getStatusBadgeClass = (status) => {
  switch (status) {
    case "Completed":
      return "bg-success";
    case "In Progress":
      return "bg-primary";
    case "Blocked":
      return "bg-danger";
    case "To Do":
    default:
      return "bg-secondary";
  }
};
