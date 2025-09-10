import api from './api';

const contestService = {
  // Get all contests
  getContests: async (params = {}) => {
    const response = await api.get('/contests', { params });
    return response.data?.data || response.data;
  },

  // Get single contest
  getContest: async (id) => {
    const response = await api.get(`/contests/${id}`);
    return response.data;
  },

  // Get upcoming contests
  getUpcomingContests: async () => {
    const response = await api.get('/contests/upcoming');
    return response.data?.data || response.data;
  },

  // Join contest
  joinContest: async (contestId) => {
    const response = await api.post(`/contests/${contestId}/join`);
    return response.data;
  },

  // Leave contest
  leaveContest: async (contestId) => {
    const response = await api.post(`/contests/${contestId}/leave`);
    return response.data;
  },

  // Get contest leaderboard
  getLeaderboard: async (contestId) => {
    const response = await api.get(`/contests/${contestId}/leaderboard`);
    return response.data;
  },

  // Get contest problems
  getContestProblems: async (contestId) => {
    const response = await api.get(`/contests/${contestId}/problems`);
    return response.data;
  },

  // Create contest (admin only)
  createContest: async (contestData) => {
    const response = await api.post('/contests', contestData);
    return response.data;
  },

  // Update contest (admin only)
  updateContest: async (id, contestData) => {
    const response = await api.put(`/contests/${id}`, contestData);
    return response.data;
  },

  // Delete contest (admin only)
  deleteContest: async (id) => {
    const response = await api.delete(`/contests/${id}`);
    return response.data;
  }
};

export default contestService;
