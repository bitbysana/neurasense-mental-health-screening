import axios from "axios";

import { API_ORIGIN } from "./config";

const api = axios.create({
  baseURL: `${API_ORIGIN}/api/`,
});

api.interceptors.request.use((config) => {
  const access = localStorage.getItem("accessToken");
  if (access) {
    config.headers.Authorization = `Bearer ${access}`;
  }
  return config;
});

export default api;
