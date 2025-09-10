import api from './api';

// Get all problems
export const getProblems = async (filters = {}) => {
  try {
    const response = await api.get('/problems', { params: filters });
    // Normalize to always return array of problems
    return response.data?.data || response.data?.problems || [];
  } catch (error) {
    throw error;
  }
};

// Get problem by slug
export const getProblemBySlug = async (slug) => {
  try {
    const response = await api.get(`/problems/${slug}`);
    return response.data?.data || response.data;
  } catch (error) {
    throw error;
  }
};

// Create new problem
export const createProblem = async (problemData) => {
  try {
    const response = await api.post('/problems', problemData);
    return response.data?.data || response.data;
  } catch (error) {
    throw error;
  }
};

// Update problem
export const updateProblem = async (id, problemData) => {
  try {
    const response = await api.put(`/problems/${id}`, problemData);
    return response.data?.data || response.data;
  } catch (error) {
    throw error;
  }
};

// Delete problem
export const deleteProblem = async (id) => {
  try {
    const response = await api.delete(`/problems/${id}`);
    return response.data?.data || response.data;
  } catch (error) {
    throw error;
  }
};

// Submit solution
export const submitSolution = async (problemId, solutionData) => {
  try {
    const response = await api.post(`/problems/${problemId}/submit`, solutionData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Get problem statistics
export const getProblemStats = async (problemId) => {
  try {
    const response = await api.get(`/problems/${problemId}/stats`);
    return response.data;
  } catch (error) {
    throw error;
  }
};
