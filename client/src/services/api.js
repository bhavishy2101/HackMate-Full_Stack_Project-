// ============================================================
// API SERVICE - Dual-Mode (Production Axios & Mock Demo)
// ============================================================
// Automatically routes to either:
//  - mockApi: when VITE_USE_MOCK=true (standalone in-browser demo)
//  - realAxios: when VITE_USE_MOCK=false (connected to Express/MongoDB backend)
// ============================================================
import axios from 'axios';
import * as mock from './mockApi';

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

const AUTH_TOKEN_KEY = 'hackmate_auth_token';

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(AUTH_TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem(AUTH_TOKEN_KEY);
      window.dispatchEvent(new Event('auth:expired'));
    }
    return Promise.reject(error);
  }
);

// ── Real Backend Implementations ─────────────────────────────
const realAuthAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
};

const realUsersAPI = {
  getAll: (params = {}) => api.get('/users', { params }),
  getById: (id) => api.get(`/users/${id}`),
  updateProfile: (formData) =>
    api.put('/users/profile', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  deleteProfile: () => api.delete('/users/profile'),
};

const realHackathonsAPI = {
  getAll: (params = {}) => api.get('/hackathons', { params }),
  getById: (id) => api.get(`/hackathons/${id}`),
  getMySubmissions: () => api.get('/hackathons/my-submissions'),
  create: (formData) =>
    api.post('/hackathons', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  update: (id, formData) =>
    api.put(`/hackathons/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  delete: (id) => api.delete(`/hackathons/${id}`),
  toggleInterest: (id) => api.post(`/hackathons/${id}/interest`),
};

const realTeamsAPI = {
  getAll: (params = {}) => api.get('/teams', { params }),
  getById: (id) => api.get(`/teams/${id}`),
  create: (data) => api.post('/teams', data),
  update: (id, data) => api.put(`/teams/${id}`, data),
  delete: (id) => api.delete(`/teams/${id}`),
  apply: (id, data) => api.post(`/teams/${id}/apply`, data),
};

const realApplicationsAPI = {
  getMy: () => api.get('/applications/my'),
  updateStatus: (id, data) => api.patch(`/applications/${id}`, data),
};

const realInvitationsAPI = {
  send: (data) => api.post('/invitations', data),
  getMy: () => api.get('/invitations/my'),
  respond: (id, data) => api.patch(`/invitations/${id}`, data),
};

const realMatchingAPI = {
  getUsersForTeam: (teamId) => api.get('/matching/users', { params: { teamId } }),
  getTeamsForUser: () => api.get('/matching/teams'),
};

const realChatAPI = {
  getConversations: () => api.get('/conversations'),
  getOrCreate: (participantId) => api.post('/conversations', { participantId }),
  getOrCreateTeamChat: (teamId) => api.post('/conversations', { teamId }),
  getMessages: (id, params = {}) => api.get(`/conversations/${id}/messages`, { params }),
};

const realNotificationsAPI = {
  getAll: () => api.get('/notifications'),
  markRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.patch('/notifications/read-all'),
};

const realReportsAPI = {
  create: (data) => api.post('/reports', data),
};

const realAdminAPI = {
  getAnalytics: () => api.get('/admin/analytics'),
  getPendingHackathons: () => api.get('/admin/hackathons/pending'),
  moderateHackathon: (id, data) => api.patch(`/admin/hackathons/${id}/moderate`, data),
  getUsers: (params = {}) => api.get('/admin/users', { params }),
  getReports: () => api.get('/admin/reports'),
  resolveReport: (id, data) => api.patch(`/admin/reports/${id}`, data),
};

// ── Smart Switcher Exports ───────────────────────────────────
export const authAPI = USE_MOCK ? mock.authAPI : realAuthAPI;
export const usersAPI = USE_MOCK ? mock.usersAPI : realUsersAPI;
export const hackathonsAPI = USE_MOCK ? mock.hackathonsAPI : realHackathonsAPI;
export const teamsAPI = USE_MOCK ? mock.teamsAPI : realTeamsAPI;
export const applicationsAPI = USE_MOCK ? mock.applicationsAPI : realApplicationsAPI;
export const invitationsAPI = USE_MOCK ? mock.invitationsAPI : realInvitationsAPI;
export const matchingAPI = USE_MOCK ? mock.matchingAPI : realMatchingAPI;
export const chatAPI = USE_MOCK ? mock.chatAPI : realChatAPI;
export const notificationsAPI = USE_MOCK ? mock.notificationsAPI : realNotificationsAPI;
export const reportsAPI = USE_MOCK ? mock.reportsAPI : realReportsAPI;
export const adminAPI = USE_MOCK ? mock.adminAPI : realAdminAPI;

export default api;
