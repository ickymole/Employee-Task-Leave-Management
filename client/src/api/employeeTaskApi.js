
import api from "./axios";

export const getMyTasks = async () => {
  const response = await api.get("/employee-tasks/my-tasks");
  return response.data;
};

export const getMyTaskById = async (id) => {
  const response = await api.get(`/employee-tasks/my-tasks/${id}`);
  return response.data;
};

export const updateMyTaskStatus = async (id, status) => {
  const response = await api.patch(
    `/employee-tasks/my-tasks/${id}/status`,
    { status }
  );
  return response.data;
};
