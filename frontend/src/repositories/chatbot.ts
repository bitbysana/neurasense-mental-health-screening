import api from "../api/axios";
import type { ChatbotResponse } from "../types/symptoms";

export const chatbotRepository = {
  sendMessage: (message: string) => api.post<ChatbotResponse>("/chatbot/", { message }),
};
