
import api from "./axios";

// Employee: Apply for leave
export const applyLeave = async (leaveData) => {
  const response = await api.post("/leaves", leaveData);
  return response.data;
};

// Employee: Get own leave applications
export const getMyLeaves = async () => {
  const response = await api.get("/leaves/my-leaves");
  return response.data;
};

// Admin/Manager: Get all leave applications
export const getAllLeaves = async (params = {}) => {
  const response = await api.get("/leaves", { params });
  return response.data;
};

// Admin/Manager: Approve or reject leave
export const reviewLeave = async (id, status) => {
  const response = await api.patch(`/leaves/${id}/review`, {
    status,
  });
  return response.data;
};
