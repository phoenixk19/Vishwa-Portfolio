import axios from 'axios';

const getAuthHeader = () => {
  const token = localStorage.getItem('adminToken');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const getPortfolio = () => axios.get('/api/portfolio').then(r => r.data);

export const updateSection = (section, data) =>
  axios.put(`/api/portfolio/${section}`, data, { headers: getAuthHeader() }).then(r => r.data);

export const updatePortfolio = (data) =>
  axios.put('/api/portfolio', data, { headers: getAuthHeader() }).then(r => r.data);
