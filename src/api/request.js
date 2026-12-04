import axios from 'axios'
import { ElMessage } from 'element-plus'
import { mockRoutes } from '@/mock' // 内置数据层：无后端时提供数据
const request = axios.create({
  baseURL: '/api/v1',
  timeout: 30000
})

// 拦截已知接口请求并返回内置数据；VITE_USE_MOCK=false 可关闭该层、转发真实后端
const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false'
if (USE_MOCK) {
  const realAdapter = request.defaults.adapter
  request.defaults.adapter = async (config) => {
    const key = `${(config.method || 'get').toUpperCase()} ${config.url}`
    const handler = mockRoutes[key]
    if (!handler) return realAdapter(config)
    const data = await handler(config)
    return { data, status: 200, statusText: 'OK', headers: {}, config }
  }
}

request.interceptors.response.use(
  response => response.data,
  error => {
    ElMessage.error(error.response?.data?.detail || '请求失败')
    return Promise.reject(error)
  }
)
export default request
