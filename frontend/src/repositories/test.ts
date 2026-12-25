import api from "../api/axios";

export const testRepository = {
  getTest: (testName: string) => api.get(`/test/${testName}/`),
  submitTest: (testName: string, answers: Record<string, number>) =>
    api.post(`/test/${testName}/submit/`, answers),
};
