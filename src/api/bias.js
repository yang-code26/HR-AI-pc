import request from './request'
export const detectBias = (data) =>
  request.post('/bias-detect', data)
