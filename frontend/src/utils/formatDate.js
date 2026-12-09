export const getDueDate = (task) => {
  if (!task) return null;
  if (task.dueDate) {
    return new Date(task.dueDate);
  }
  if (task.createdAt) {
    const base = new Date(task.createdAt);
    base.setDate(base.getDate() + (Number(task.timeToComplete) || 0));
    return base;
  }
  return null;
};

export const formatDueDate = (task) => {
  const date = getDueDate(task);
  if (!date || Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export const toInputDateValue = (dateVal) => {
  if (!dateVal) return "";
  const d = new Date(dateVal);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().split("T")[0];
};
