import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:8080/api",
});

// Attach JWT token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

//////////////////////////////////////////////////////
// AUTH SERVICE
//////////////////////////////////////////////////////
export const authService = {
  login: (email, password) => API.post("/auth/login", { email, password }),
  register: (data) => API.post("/auth/register", data),
  getProfile: () => API.get("/auth/profile"),
};

//////////////////////////////////////////////////////
// COMPLIANCE SERVICE — URLs matched to backend controller
//////////////////////////////////////////////////////
export const complianceService = {
  // GET /api/compliance/all — all roles
  getAll: (page = 0, size = 10) =>
    API.get(`/compliance/all?page=${page}&size=${size}`),

  // GET /api/compliance/stats — ADMIN and MANAGER only
  getStats: () => API.get("/compliance/stats"),

  // GET /api/compliance/overdue — all roles
  getOverdue: () => API.get("/compliance/overdue"),

  // GET /api/compliance/due-soon — all roles
  getDueSoon: (days = 7) => API.get(`/compliance/due-soon?days=${days}`),

  // GET /api/compliance/{id} — all roles
  getById: (id) => API.get(`/compliance/${id}`),

  // POST /api/compliance/create — ADMIN and MANAGER only
  create: (data) => API.post("/compliance/create", data),

  // PUT /api/compliance/{id} — ADMIN and MANAGER only
  update: (id, data) => API.put(`/compliance/${id}`, data),

  // DELETE /api/compliance/{id} — ADMIN only
  delete: (id) => API.delete(`/compliance/${id}`),

  // GET /api/compliance/search — all roles
  search: (q, page = 0, size = 10) =>
    API.get(`/compliance/search?q=${q}&page=${page}&size=${size}`),

  // GET /api/compliance/filter/status — all roles
  filterByStatus: (status, page = 0, size = 10) =>
    API.get(`/compliance/filter/status?status=${status}&page=${page}&size=${size}`),

  // GET /api/compliance/filter/priority — all roles
  filterByPriority: (priority, page = 0, size = 10) =>
    API.get(`/compliance/filter/priority?priority=${priority}&page=${page}&size=${size}`),

  // CSV Export — frontend generates it from data (no backend endpoint exists)
  exportCsv: async () => {
    const res = await API.get("/compliance/all?page=0&size=1000");
    const records = res.data?.content || [];
    const headers = [
      "ID", "Title", "Section", "Compliance Type", "Company",
      "Status", "Priority", "Due Date", "Assigned To",
      "Compliance Score", "Penalty Amount", "Remarks"
    ];
    const rows = records.map(r => [
      r.id, r.title, r.sectionNumber, r.complianceType, r.companyName,
      r.status, r.priority, r.dueDate, r.assignedTo,
      r.complianceScore ?? '', r.penaltyAmount ?? '', r.remarks ?? ''
    ]);
    const csv = [headers, ...rows]
      .map(row => row.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(","))
      .join("\n");
    return { data: csv };
  },

  // AI endpoints
 getAIRecommendation: (id) => API.get(`/ai/recommend/${id}`),
  generateReport: () => API.get("/ai/report"),
  aiDescribe: (id) => API.post(`/ai/describe/${id}`),
  aiRecommend: (id) => API.post(`/ai/recommend/${id}`),
  aiReport: (id) => API.post(`/ai/report/${id}`),
};