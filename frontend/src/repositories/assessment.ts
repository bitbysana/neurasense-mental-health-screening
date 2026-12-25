import api from "../api/axios";

export const assessmentRepository = {
  getById: (id: number) => api.get(`assessments/${id}/`),
};
