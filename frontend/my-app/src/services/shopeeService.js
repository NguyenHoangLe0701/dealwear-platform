import api from './api';

const shopeeService = {
  scanDeals: async () => {
    const response = await api.post('/shopee/scan');
    return response.data;
  },
  
  getLatestDeals: async () => {
    const response = await api.get('/shopee/latest-deals');
    return response.data;
  },
};

export default shopeeService;
