import api from './api';

export const getGlobalLeaderboard = async (limit = 20) => {
  const res = await api.get('/leaderboard', { params: { limit } });
  return res.data?.data || [];
};

export default { getGlobalLeaderboard };


