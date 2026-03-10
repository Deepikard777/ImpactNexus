import axios from "axios";

/* --------------------------------
   AXIOS BASE CLIENT (Relative /api)
-------------------------------- */

const api = axios.create({
  baseURL: "/api",
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000,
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
    api.post("/chat", {
      message: message,
      user_id: userId,
      session_id: sessionId,
      doc_id: docId,
    }),
};

/* --------------------------------
   PROFILE API
-------------------------------- */

export const profileAPI = {
  save: (data: any) =>
    api.post("/profile", data),

  get: (userId: number = 1) =>
    api.get(`/profile?userId=${userId}`),
};

/* --------------------------------
   DOCUMENT API
-------------------------------- */

export const documentAPI = {
  upload: (file: File | FormData) => {
    if (file instanceof FormData) {
      return api.post("/documents", file, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
    }
    const formData = new FormData();
    formData.append("file", file);

    return api.post("/documents", formData, {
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
    api.post("/simulation", profile),
};

/* --------------------------------
   DEDUCTION ANALYSIS API
-------------------------------- */

export const deductionAPI = {
  analyze: (userId: number = 1) =>
    api.get(`/deductions?userId=${userId}`),
};

export default api;