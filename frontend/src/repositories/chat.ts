import api from "../api/axios";

export const chatRepository = {
  getChat: (chatId: number) => api.get(`chat/${chatId}/`),
  sendMessage: (chatId: number, content: string) => api.post(`chat/${chatId}/send/`, { content }),
};
