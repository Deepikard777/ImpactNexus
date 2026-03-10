import axios from "axios";

/* --------------------------------
   AXIOS BASE CLIENT
-------------------------------- */

const api = axios.create({
  baseURL: "http://localhost:8000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

/* --------------------------------
   CHAT API
-------------------------------- */

export const chatAPI = {

  sendMessage: (
    message: string,
    userId: number = 1,
    sessionId: number | null = null,
    docId: number | null = null
  ) =>
    api.post("/chat/message", {
      message: message,
      user_id: userId,
      session_id: sessionId,
      doc_id: docId,
    }),

  getSessions: (userId: number = 1) =>
    api.get(`/chat/sessions/${userId}`),

  getHistory: (sessionId: number) =>
    api.get(`/chat/history/${sessionId}`),
};

/* --------------------------------
   PROFILE API
-------------------------------- */

export const profileAPI = {
  save: (data: any) =>
    api.post("/profile/", data),

  get: (userId: number = 1) =>
    api.get(`/profile/${userId}`),
};

/* --------------------------------
   DOCUMENT API
-------------------------------- */

export const documentAPI = {
  upload: (file: File) => {

    const formData = new FormData();
    formData.append("file", file);

    return api.post("/documents/upload", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
  },
};

/* --------------------------------
   TAX SIMULATION API
-------------------------------- */

export const simulationAPI = {
  run: (profile: any) =>
    api.post("/simulation/run", profile),
};

/* --------------------------------
   DEDUCTION ANALYSIS API
-------------------------------- */

export const deductionAPI = {
  analyze: (userId: number) =>
    api.get(`/deductions/analyze/${userId}`),
};

export default api;