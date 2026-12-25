import api from "../api/axios";

export const contactRepository = {
  sendMessage: (data: { name: string; email: string; msg: string }) => api.post("contact/", data),
};
