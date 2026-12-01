
import api from "./axios";

// Employee: Check in
export const checkIn = async () => {
  const response = await api.post("/attendance/check-in");
  return response.data;
};

// Employee: Check out
export const checkOut = async () => {
  const response = await api.patch("/attendance/check-out");
  return response.data;
};

// Employee: Get personal attendance history
export const getMyAttendance = async () => {
  const response = await api.get("/attendance/my-attendance");
  return response.data;
};

// Admin/Manager: Get all attendance records
export const getAllAttendance = async (params = {}) => {
  const response = await api.get("/attendance", { params });
  return response.data;
};
