import api from './api';

const shopeeService = {
  scanDeals: async () => {
    const response = await api.post('/api/v1/shopee/scan');
    return response.data;
  },
  
  getLatestDeals: async () => {
    const response = await api.get('/api/v1/shopee/latest-deals');
    return response.data;
  },
};

export default shopeeService;
