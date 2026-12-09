import { createContext, useContext, useState, useEffect, useCallback } from "react";
import axiosInstance from "../api/axiosInstance";
import { useAuth } from "./AuthContext";

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();

  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [teams, setTeams] = useState([]);
  const [tags, setTags] = useState([]);
  const [users, setUsers] = useState([]);
  const [loadingTasks, setLoadingTasks] = useState(false);

  const fetchMetadata = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const [projRes, teamRes, tagRes, userRes] = await Promise.all([
        axiosInstance.get("/projects"),
        axiosInstance.get("/teams"),
        axiosInstance.get("/tags"),
        axiosInstance.get("/users"),
      ]);
      setProjects(projRes.data);
      setTeams(teamRes.data);
      setTags(tagRes.data);
      setUsers(userRes.data);
    } catch (error) {
      console.error("Failed to fetch metadata:", error);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchMetadata();
    } else {
      setTasks([]);
      setProjects([]);
      setTeams([]);
      setTags([]);
      setUsers([]);
    }
  }, [isAuthenticated, fetchMetadata]);

  const fetchTasks = useCallback(async (filters = {}) => {
    setLoadingTasks(true);
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.append(key, value);
      });
      const res = await axiosInstance.get(`/tasks?${params.toString()}`);
      setTasks(res.data);
      return res.data;
    } catch (error) {
      console.error("Failed to fetch tasks:", error);
      return [];
    } finally {
      setLoadingTasks(false);
    }
  }, []);

  const createTask = async (taskData) => {
    const res = await axiosInstance.post("/tasks", taskData);
    setTasks((prev) => [res.data, ...prev]);
    return res.data;
  };

  const updateTask = async (taskId, updates) => {
    const res = await axiosInstance.post(`/tasks/${taskId}`, updates);
    setTasks((prev) => prev.map((t) => (t._id === taskId ? res.data : t)));
    return res.data;
  };

  const deleteTask = async (taskId) => {
    await axiosInstance.delete(`/tasks/${taskId}`);
    setTasks((prev) => prev.filter((t) => t._id !== taskId));
  };

  const createProject = async (projectData) => {
    const res = await axiosInstance.post("/projects", projectData);
    setProjects((prev) => [res.data, ...prev]);
    return res.data;
  };

  const createTeam = async (teamData) => {
    const res = await axiosInstance.post("/teams", teamData);
    setTeams((prev) => [...prev, res.data]);
    return res.data;
  };

  const addTeamMember = async (teamId, userId) => {
    const res = await axiosInstance.post(`/teams/${teamId}/members`, { userId });
    setTeams((prev) => prev.map((t) => (t._id === teamId ? res.data : t)));
    return res.data;
  };

  const createTag = async (tagData) => {
    const res = await axiosInstance.post("/tags", tagData);
    setTags((prev) => [...prev, res.data]);
    return res.data;
  };

  return (
    <AppContext.Provider
      value={{
        tasks,
        projects,
        teams,
        tags,
        users,
        loadingTasks,
        fetchMetadata,
        fetchTasks,
        createTask,
        updateTask,
        deleteTask,
        createProject,
        createTeam,
        addTeamMember,
        createTag,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
