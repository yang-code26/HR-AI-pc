import request from './request'
export const predictPerformance = (data) =>
  request.post('/performance-predict', data)
